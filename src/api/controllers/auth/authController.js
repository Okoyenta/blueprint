import { signUpWithEmailAndPassword, signInWithEmailAndPassword } from '../../../services/core/authService.js';
import logger from '../../../utils/logger.js';

export const signUp = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
    }

    try {
        const user = await signUpWithEmailAndPassword(email, password);
        res.status(201).json({ message: 'User created successfully', user });
    } catch (error) {
        logger.error(`Sign-up failed for ${email}:`, error);
        res.status(500).json({ error: 'Failed to create user.', details: error.message });
    }
};

export const signIn = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
    }

    try {
        const user = await signInWithEmailAndPassword(email, password);
        res.status(200).json({ message: 'Sign-in successful', user });
    } catch (error) {
        logger.error(`Sign-in failed for ${email}:`, error);
        res.status(401).json({ error: 'Authentication failed.', details: error.message });
    }
};
