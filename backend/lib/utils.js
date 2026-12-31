import jwt from 'jsonwebtoken';

export const generateToken = (userId, res) => {
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: '7d',
        issuer: 'yaroo-api',
        audience: 'yaroo-client'
    });

    res.cookie('ChatAppToken', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        path: '/',
        maxAge: 7 * 24 * 60 * 60 * 1000
    })
};

export const verifyTokenOptions = {
    issuer: 'yaroo-api',
    audience: 'yaroo-client'
};
