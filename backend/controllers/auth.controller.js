import User from '../model/user.model.js';
import bcrypt from 'bcryptjs';
import { generateToken } from '../lib/utils.js';
import cloudinary from '../lib/cloudinary.js';
import { ApiError } from '../lib/ApiError.js';

const normalizeEmail = (email) => typeof email === 'string' ? email.trim().toLowerCase() : '';

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const isStrongPassword = (password) => (
    typeof password === 'string' &&
    password.length >= 8 &&
    password.length <= 128 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /\d/.test(password)
);

const toPublicUser = (user) => ({
    _id: user._id,
    firstname: user.firstname,
    username: user.username,
    email: user.email,
    profilePicture: user.profilePicture,
    createdAt: user.createdAt,
});

const MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024;
const profileImagePattern = /^data:image\/(?:jpeg|png|webp);base64,([a-zA-Z0-9+/]+={0,2})$/;

const buildUsername = (user) => (
    user.username ||
    user.email?.split('@')[0]?.replace(/[^a-z0-9_]/gi, '').toLowerCase().slice(0, 20) ||
    `user${user._id.toString().slice(-8)}`
);

const ensureUsername = async (user) => {
    if (user.username) return user;

    const baseUsername = buildUsername(user).padEnd(3, '0');
    let nextUsername = baseUsername;
    let suffix = 1;

    while (await User.exists({ username: nextUsername, _id: { $ne: user._id } })) {
        nextUsername = `${baseUsername.slice(0, 20)}${suffix}`;
        suffix += 1;
    }

    user.username = nextUsername;
    await user.save({ validateBeforeSave: false });
    return user;
};

export const signup = async (req, res) => {
    const { firstname, email, password, username } = req.body || {};
    const normalizedEmail = normalizeEmail(email);
    const trimmedFirstname = typeof firstname === 'string' ? firstname.trim() : '';
    const normalizedUsername = (typeof username === 'string' ? username.trim().toLowerCase() : '') ||
        normalizedEmail?.split('@')[0]?.replace(/[^a-z0-9_]/g, '').slice(0, 20);

    if (!trimmedFirstname || !normalizedEmail || !password) {
        throw new ApiError(400, 'All fields are required', { code: 'MISSING_FIELDS' });
    }

    if (trimmedFirstname.length < 2 || trimmedFirstname.length > 30) {
        throw new ApiError(400, 'Name must be between 2 and 30 characters', { code: 'INVALID_NAME' });
    }

    if (normalizedEmail.length > 254 || !isValidEmail(normalizedEmail)) {
        throw new ApiError(400, 'Invalid email format', { code: 'INVALID_EMAIL' });
    }

    if (!/^[a-z0-9_]{3,24}$/.test(normalizedUsername)) {
        throw new ApiError(400, 'Username must be 3-24 characters and only use letters, numbers, or underscore', { code: 'INVALID_USERNAME' });
    }

    if (!isStrongPassword(password)) {
        throw new ApiError(400, 'Password must be 8-128 characters and include uppercase, lowercase, and a number', { code: 'WEAK_PASSWORD' });
    }

    const existingUser = await User.findOne({
        $or: [{ email: normalizedEmail }, { username: normalizedUsername }]
    });

    if (existingUser) {
        if (existingUser.username === normalizedUsername && existingUser.email !== normalizedEmail) {
            throw new ApiError(409, 'Username already taken', { code: 'USERNAME_TAKEN' });
        }

        throw new ApiError(409, 'Unable to create account with those details', { code: 'ACCOUNT_UNAVAILABLE' });
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    const savedUser = await User.create({
        firstname: trimmedFirstname,
        username: normalizedUsername,
        email: normalizedEmail,
        password: hashedPassword
    });

    generateToken(savedUser._id, res);

    return res.status(201).json(toPublicUser(savedUser));
};

export const login = async (req, res) => {
    const { email, password } = req.body || {};
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail || typeof password !== 'string' || !password || password.length > 128) {
        throw new ApiError(400, 'All fields are required', { code: 'MISSING_FIELDS' });
    }

    if (normalizedEmail.length > 254 || !isValidEmail(normalizedEmail)) {
        throw new ApiError(400, 'Invalid email format', { code: 'INVALID_EMAIL' });
    }

    const user = await User.findOne({ email: normalizedEmail }).select("+password");

    if (!user) {
        throw new ApiError(400, 'Invalid email or password', { code: 'INVALID_CREDENTIALS' });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
        throw new ApiError(400, 'Invalid email or password', { code: 'INVALID_CREDENTIALS' });
    }

    await ensureUsername(user);

    generateToken(user._id, res);

    return res.status(200).json(toPublicUser(user));
};

export const logout = async (req, res) => {
    res.clearCookie('ChatAppToken', {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        path: '/'
    });

    return res.status(200).json({ message: 'Logout successful' });
};

export const updateProfile = async (req, res) => {
    const { profilePicture } = req.body;
    const userId = req.user._id;

    if (typeof profilePicture !== 'string') {
        throw new ApiError(400, 'Profile pic is required', { code: 'VALIDATION_ERROR' });
    }

    const imageMatch = profilePicture.match(profileImagePattern);
    if (!imageMatch) {
        throw new ApiError(400, 'Only JPEG, PNG, or WebP profile images are allowed', { code: 'INVALID_IMAGE' });
    }

    const padding = imageMatch[1].endsWith('==') ? 2 : imageMatch[1].endsWith('=') ? 1 : 0;
    const imageBytes = Math.floor(imageMatch[1].length * 3 / 4) - padding;
    if (imageBytes > MAX_PROFILE_IMAGE_BYTES) {
        throw new ApiError(413, 'Profile image must be 5MB or smaller', { code: 'IMAGE_TOO_LARGE' });
    }

    const uploadResponse = await cloudinary.uploader.upload(profilePicture, {
        folder: "uploads",
        quality: "auto:eco",
        fetch_format: "auto",
        width: 1600,
        crop: "limit"
    });

    const updatedUser = await User.findByIdAndUpdate(
        userId,
        { profilePicture: uploadResponse.secure_url },
        { new: true }
    );

    return res.status(200).json(toPublicUser(updatedUser));
};

export const checkAuth = async (req, res) => {
    const user = await User.findById(req.user._id);
    if (!user) {
        throw new ApiError(401, 'Unauthorized user', { code: 'UNAUTHORIZED' });
    }

    await ensureUsername(user);
    return res.status(200).json(toPublicUser(user));
};
