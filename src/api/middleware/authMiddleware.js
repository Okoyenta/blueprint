import { getAuth } from 'firebase-admin/auth';
import * as userService from '../../services/core/userService.js';
import logger from '../../utils/logger.js';

const verifyFirebaseToken = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'No token provided or invalid token format.' });
    }

    const idToken = authHeader.split('Bearer ')[1];

    try {
        const decodedToken = await getAuth().verifyIdToken(idToken);
        req.firebaseUser = decodedToken; // Attach Firebase decoded token to request

        let user = await userService.getUserByEmail(decodedToken.email);

        if (!user) {
            logger.warn(`User with email ${decodedToken.email} (Firebase UID: ${decodedToken.uid}) not found in Firestore. User should be synced via Firebase Auth trigger.`);
            return res.status(404).json({ error: 'User not found in database. Please ensure user sync is configured.' });
        }

        req.user = user; // Attach our Firestore user object to request
        next();
    } catch (error) {
        logger.error('Error verifying Firebase ID token:', error);
        return res.status(403).json({ error: 'Invalid or expired token.', details: error.message });
    }
};

export default verifyFirebaseToken;
