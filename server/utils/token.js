import jwt from 'jsonwebtoken';

export const generateToken = (userId, role) => {
    try {
        const payload = {
            userId,
            role
        };

        const token = jwt.sign(payload, process.env.SECRET_KEY, { expiresIn: '7d' });
        return token;
    } catch (error) {
        throw new Error("Error generating token");
    }
}