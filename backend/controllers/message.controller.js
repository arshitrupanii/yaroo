import mongoose from 'mongoose';
import User from '../model/user.model.js';
import Message from '../model/message.model.js';
import Group from '../model/group.model.js';
import cloudinary from '../lib/cloudinary.js';
import { emitToUser, emitToUsers, emitToUserWithAck } from "../lib/socket.js";
import { ApiError } from '../lib/ApiError.js';

const userFields = "_id firstname username profilePicture";
const publicUserFields = "_id firstname username profilePicture";
const DISCOVER_PAGE_SIZE = 20;
const MAX_DISCOVER_PAGE = 1000;
const MAX_MESSAGE_LENGTH = 4000;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const imageDataPattern = /^data:image\/(?:jpeg|png|webp|gif);base64,([a-zA-Z0-9+/]+={0,2})$/;

const toPublicUser = (user) => ({
    _id: user._id,
    firstname: user.firstname,
    username: user.username,
    profilePicture: user.profilePicture
});

const getFriendshipStatus = (userId, currentUser) => {
    const id = userId.toString();

    return currentUser.friends.some((friendId) => friendId.toString() === id)
        ? 'friends'
        : currentUser.friendRequestsSent.some((friendId) => friendId.toString() === id)
            ? 'sent'
            : currentUser.friendRequestsReceived.some((friendId) => friendId.toString() === id)
                ? 'received'
                : 'none';
};

const validateMessagePayload = (text, image) => {
    if (text !== undefined && typeof text !== 'string') {
        throw new ApiError(400, 'Message text must be a string', { code: 'VALIDATION_ERROR' });
    }

    if (image !== undefined && image !== null && typeof image !== 'string') {
        throw new ApiError(400, 'Invalid image', { code: 'VALIDATION_ERROR' });
    }

    const normalizedText = text?.trim() || '';
    if (normalizedText.length > MAX_MESSAGE_LENGTH) {
        throw new ApiError(400, `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters`, { code: 'VALIDATION_ERROR' });
    }

    if (image) {
        const match = image.match(imageDataPattern);
        if (!match) {
            throw new ApiError(400, 'Only JPEG, PNG, WebP, or GIF images are allowed', { code: 'INVALID_IMAGE' });
        }

        const padding = match[1].endsWith('==') ? 2 : match[1].endsWith('=') ? 1 : 0;
        const imageBytes = Math.floor(match[1].length * 3 / 4) - padding;
        if (imageBytes > MAX_IMAGE_BYTES) {
            throw new ApiError(413, 'Image must be 5MB or smaller', { code: 'IMAGE_TOO_LARGE' });
        }
    }

    if (!normalizedText && !image) {
        throw new ApiError(400, 'Text or image is required', { code: 'VALIDATION_ERROR' });
    }

    return normalizedText;
};

const assertFriends = async (userId, otherUserId) => {
    if (!mongoose.Types.ObjectId.isValid(otherUserId)) {
        throw new ApiError(400, 'Invalid user id', { code: 'INVALID_ID' });
    }

    const user = await User.findById(userId).select('friends');
    if (!user?.friends.some((id) => id.toString() === otherUserId.toString())) {
        throw new ApiError(403, 'You can only message friends', { code: 'NOT_FRIENDS' });
    }
};

const emitMessageWithDeliveryAck = (message, sender) => {
    const messagePayload = {
        ...message.toObject(),
        sender
    };

    emitToUserWithAck(message.receiverId, "newMessage", messagePayload, 5000, async (error, responses = []) => {
        const delivered = responses.some((response) => response?.received === true);

        if (!delivered) {
            if (error) console.warn(`Message ${message._id} was not acknowledged by receiver sockets`);
            return;
        }

        try {
            const deliveredMessage = await Message.findOneAndUpdate(
                { _id: message._id, status: 'sent' },
                { status: 'delivered' },
                { new: true }
            );

            if (!deliveredMessage) return;

            emitToUsers([message.senderId, message.receiverId], "messageUpdated", deliveredMessage);
        } catch (deliveryError) {
            console.error(`Failed to update delivery status for ${message._id}: ${deliveryError.message}`);
        }
    });
};

const getMemberIds = (group) => group.members.map((memberId) => memberId.toString());

const markConversationMessagesSeen = async (viewerId, senderId) => {
    const seenUpdate = await Message.updateMany(
        {
            senderId,
            receiverId: viewerId,
            status: { $ne: 'seen' },
            deletedAt: { $exists: false },
            deletedFor: { $ne: viewerId }
        },
        { status: 'seen', readAt: new Date() }
    );

    if (seenUpdate.modifiedCount > 0) {
        emitToUser(senderId, "messagesSeen", { by: viewerId, conversationId: viewerId });
    }

    return seenUpdate.modifiedCount;
};

export const getUserFromSidebar = async (req, res) => {
    const loggedInUserId = req.user._id;
    const currentUser = await User.findById(loggedInUserId)
        .populate('friends', publicUserFields)
        .select('friends');

    const friends = currentUser?.friends || [];
    const friendIds = friends.map((friend) => friend._id);

    const unreadCounts = await Message.aggregate([
        {
            $match: {
                senderId: { $in: friendIds },
                receiverId: loggedInUserId,
                status: { $ne: 'seen' },
                deletedAt: { $exists: false },
                deletedFor: { $ne: loggedInUserId }
            }
        },
        { $group: { _id: '$senderId', count: { $sum: 1 } } }
    ]);

    const unreadCountByUserId = new Map(
        unreadCounts.map((item) => [item._id.toString(), item.count])
    );

    const lastMessages = friendIds.length > 0
        ? await Message.aggregate([
            {
                $match: {
                    deletedAt: { $exists: false },
                    deletedFor: { $ne: loggedInUserId },
                    $or: [
                        { senderId: loggedInUserId, receiverId: { $in: friendIds } },
                        { senderId: { $in: friendIds }, receiverId: loggedInUserId }
                    ]
                }
            },
            { $sort: { createdAt: -1 } },
            {
                $addFields: {
                    conversationUserId: {
                        $cond: [
                            { $eq: ['$senderId', loggedInUserId] },
                            '$receiverId',
                            '$senderId'
                        ]
                    }
                }
            },
            { $group: { _id: '$conversationUserId', message: { $first: '$$ROOT' } } }
        ])
        : [];

    const lastMessageByUserId = new Map(
        lastMessages.map((item) => [item._id.toString(), item.message])
    );

    const friendsWithUnreadCounts = friends.map((friend) => ({
        ...friend.toObject(),
        friendshipStatus: 'friends',
        unreadCount: unreadCountByUserId.get(friend._id.toString()) || 0,
        lastMessage: lastMessageByUserId.get(friend._id.toString()) || null
    }));

    return res.status(200).json(friendsWithUnreadCounts);
};

export const getSearchUser = async (req, res) => {
    const loggedInUserId = req.user._id;
    const { username } = req.params;

    if (typeof username !== 'string' || username.trim().length < 1 || username.trim().length > 50) {
        throw new ApiError(400, 'Username is required', { code: 'VALIDATION_ERROR' });
    }

    const escapedUsername = username.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const currentUser = await User.findById(loggedInUserId).select('friends friendRequestsSent friendRequestsReceived');
    const users = await User.find({
        _id: { $ne: loggedInUserId },
        $or: [
            { firstname: { $regex: escapedUsername, $options: 'i' } },
            { username: { $regex: escapedUsername, $options: 'i' } }
        ]
    })
        .select(userFields)
        .limit(10);

    const decoratedUsers = users.map((user) => {
        const userObject = user.toObject();

        return {
            ...userObject,
            friendshipStatus: getFriendshipStatus(user._id, currentUser)
        };
    });

    return res.status(200).json(decoratedUsers);
};

export const getDiscoverUsers = async (req, res) => {
    const pageValue = req.query.page === undefined ? '1' : req.query.page;
    const page = Number(pageValue);

    if (typeof pageValue !== 'string' || !/^[1-9]\d*$/.test(pageValue) || !Number.isSafeInteger(page) || page > MAX_DISCOVER_PAGE) {
        throw new ApiError(400, 'Page must be a positive integer no greater than 1000', { code: 'VALIDATION_ERROR' });
    }

    const currentUser = await User.findById(req.user._id)
        .select('friends friendRequestsSent friendRequestsReceived');
    const excludedFriendIds = currentUser.friends;
    const query = {
        _id: { $ne: req.user._id, $nin: excludedFriendIds }
    };
    const users = await User.find(query)
        .select(userFields)
        .sort({ firstname: 1, _id: 1 })
        .skip((page - 1) * DISCOVER_PAGE_SIZE)
        .limit(DISCOVER_PAGE_SIZE + 1);
    const hasMore = users.length > DISCOVER_PAGE_SIZE;
    const decoratedUsers = users.slice(0, DISCOVER_PAGE_SIZE).map((user) => ({
        ...user.toObject(),
        friendshipStatus: getFriendshipStatus(user._id, currentUser)
    }));

    return res.status(200).json({
        users: decoratedUsers,
        hasMore,
        page
    });
};

export const getMessage = async (req, res) => {
    const { id: userToChatid } = req.params;
    const myId = req.user._id;

    await assertFriends(myId, userToChatid);
    await markConversationMessagesSeen(myId, userToChatid);

    const messages = await Message.find({
        deletedAt: { $exists: false },
        deletedFor: { $ne: myId },
        $or: [
            { senderId: myId, receiverId: userToChatid },
            { senderId: userToChatid, receiverId: myId }
        ]
    }).sort({ createdAt: 1 });

    return res.status(200).json(messages);
};

export const markMessagesSeen = async (req, res) => {
    const { id: userToChatid } = req.params;
    const myId = req.user._id;

    await assertFriends(myId, userToChatid);

    const updatedCount = await markConversationMessagesSeen(myId, userToChatid);

    return res.status(200).json({ updatedCount });
};

export const sendMessage = async (req, res) => {
    const { text, image } = req.body;
    const { id: receiverId } = req.params;
    const senderId = req.user._id;

    await assertFriends(senderId, receiverId);

    const normalizedText = validateMessagePayload(text, image);

    let imageUrl;

    if (image) {
        const uploadResponse = await cloudinary.uploader.upload(image, {
            folder: "uploads",
            quality: "auto:eco",
            fetch_format: "auto",
            width: 1600,
            crop: "limit"
        });

        imageUrl = uploadResponse.secure_url;
    }

    const newMessage = await Message.create({
        senderId,
        receiverId,
        text: normalizedText,
        image: imageUrl,
        status: 'sent'
    });

    emitMessageWithDeliveryAck(newMessage, toPublicUser(req.user));

    return res.status(201).json(newMessage);
};

export const sendGroupMessage = async (req, res) => {
    const { text, image } = req.body;
    const { id: groupId } = req.params;
    const senderId = req.user._id;

    const group = await Group.findById(groupId).select('members name updatedAt');
    if (!group) throw new ApiError(404, 'Group not found', { code: 'GROUP_NOT_FOUND' });

    const memberIds = getMemberIds(group);
    if (!memberIds.includes(senderId.toString())) {
        throw new ApiError(403, 'You are not in this group', { code: 'GROUP_FORBIDDEN' });
    }

    const normalizedText = validateMessagePayload(text, image);

    let imageUrl;

    if (image) {
        const uploadResponse = await cloudinary.uploader.upload(image, {
            folder: "uploads/groups",
            quality: "auto:eco",
            fetch_format: "auto",
            width: 1600,
            crop: "limit"
        });

        imageUrl = uploadResponse.secure_url;
    }

    const newMessage = await Message.create({
        senderId,
        groupId,
        text: normalizedText,
        image: imageUrl,
        status: 'sent',
        readBy: [senderId]
    });

    await Group.findByIdAndUpdate(groupId, { updatedAt: new Date() });
    const populatedMessage = await Message.findById(newMessage._id).populate("senderId", publicUserFields);
    const payload = {
        ...populatedMessage.toObject(),
        group: { _id: group._id, name: group.name, members: group.members },
    };

    emitToUsers(memberIds, "newGroupMessage", payload);

    return res.status(201).json(populatedMessage);
};

export const editMessage = async (req, res) => {
    const { id } = req.params;
    const { text } = req.body;
    const senderId = req.user._id;

    if (typeof text !== 'string' || !text.trim()) {
        throw new ApiError(400, 'Message text is required', { code: 'VALIDATION_ERROR' });
    }

    if (text.trim().length > MAX_MESSAGE_LENGTH) {
        throw new ApiError(400, `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters`, { code: 'VALIDATION_ERROR' });
    }

    const message = await Message.findOne({ _id: id, senderId, deletedAt: { $exists: false } });

    if (!message) {
        throw new ApiError(404, 'Message not found', { code: 'MESSAGE_NOT_FOUND' });
    }

    message.text = text.trim();
    message.editedAt = new Date();
    await message.save();

    if (message.groupId) {
        await message.populate("senderId", publicUserFields);
        const group = await Group.findById(message.groupId).select("members");
        if (group) emitToUsers(group.members, "messageUpdated", message);
    } else {
        emitToUsers([message.senderId, message.receiverId], "messageUpdated", message);
    }

    return res.status(200).json(message);
};

export const deleteMessage = async (req, res) => {
    const { id } = req.params;
    const userId = req.user._id;

    const message = await Message.findOne({
        _id: id,
        deletedAt: { $exists: false },
        $or: [{ senderId: userId }, { receiverId: userId }, { groupId: { $exists: true } }]
    });

    if (!message) {
        throw new ApiError(404, 'Message not found', { code: 'MESSAGE_NOT_FOUND' });
    }

    let group = null;
    if (message.groupId) {
        group = await Group.findById(message.groupId).select("members");
        if (!group?.members.some((memberId) => memberId.toString() === userId.toString())) {
            throw new ApiError(403, 'You are not in this group', { code: 'GROUP_FORBIDDEN' });
        }
    }

    const isSender = message.senderId.toString() === userId.toString();
    if (isSender) {
        message.deletedAt = new Date();
        message.text = '';
        message.image = '';
    } else {
        message.deletedFor.addToSet(userId);
    }

    await message.save();

    if (isSender) {
        const payload = {
            _id: message._id,
            senderId: message.senderId,
            receiverId: message.receiverId,
            groupId: message.groupId,
            status: message.status
        };

        if (message.groupId) {
            if (group) emitToUsers(group.members, "messageDeleted", payload);
        } else {
            emitToUsers([message.senderId, message.receiverId], "messageDeleted", payload);
        }
    }

    return res.status(200).json({ message: 'Message deleted', messageId: id });
};
