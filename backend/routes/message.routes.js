import express from 'express';
import { deleteMessage, editMessage, getUserFromSidebar, getSearchUser, getDiscoverUsers, getMessage, markMessagesSeen, sendGroupMessage, sendMessage } from '../controllers/message.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../lib/asyncHandler.js';

const router = express.Router();

router.get('/users', authMiddleware, asyncHandler(getUserFromSidebar));
router.get('/search/:username', authMiddleware, asyncHandler(getSearchUser));
router.get('/discover', authMiddleware, asyncHandler(getDiscoverUsers));
router.patch('/seen/:id', authMiddleware, asyncHandler(markMessagesSeen));
router.get('/:id', authMiddleware, asyncHandler(getMessage));
router.post('/send/:id', authMiddleware, asyncHandler(sendMessage));
router.post('/group/:id/send', authMiddleware, asyncHandler(sendGroupMessage));
router.put('/:id', authMiddleware, asyncHandler(editMessage));
router.delete('/:id', authMiddleware, asyncHandler(deleteMessage));

export default router;
