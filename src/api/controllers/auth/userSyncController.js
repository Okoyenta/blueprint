import * as userService from '../../../services/core/userService.js';
import logger from '../../../utils/logger.js';

/**
 * Handles user creation requests from a Firebase Auth trigger (e.g., Cloud Function).
 * This endpoint is responsible for syncing Firebase Auth users to our Firestore database.
 * @param {object} req - The Express request object.
 * @param {object} req.body - The request body containing user data from Firebase Auth.
 * @param {string} req.body.uid - The Firebase Auth User ID.
 * @param {string} req.body.email - The user's email.
 * @param {string} [req.body.displayName] - The user's display name.
 * @param {string} [req.body.photoURL] - The user's photo URL.
 * @param {string} [req.body.providerId] - The sign-in provider ID (e.g., 'google.com', 'password').
 * @param {object} res - The Express response object.
 */
export const syncUserFromFirebaseAuth = async (req, res) => {
    const { uid, email } = req.user; // comes from verified token

    if (!req.body) {
        return res.status(400).json({ error: "Request body is required." });
    }

    const { displayName, photoURL, providerId } = req.body;

    if (!uid || !email) {
        return res.status(400).json({ error: 'UID and email are required for user sync.' });
    }

    try {
        // Check if user already exists in our Firestore database
        let user = await userService.getUserByEmail(email);

        if (user) {
            logger.info(`User with email ${email} (UID: ${uid}) already exists in Firestore. Skipping creation.`);
            return res.status(200).json({ message: 'User already synced.', user });
        }

        // Determine googleId if signed in with Google
        const googleId = (providerId === 'google.com') ? uid : null;

        const newUserData = {
            email,
            firebaseUid: uid,
            displayName: displayName || null,
            profilePictureUrl: photoURL || null,
            googleId,
        };

        user = await userService.createUser(newUserData);
        logger.info(`Successfully synced user ${email} (UID: ${uid}) to Firestore.`);
        res.status(201).json({ message: 'User synced successfully.', user });

    } catch (error) {
        logger.error(`Error syncing user ${email} (UID: ${uid}) from Firebase Auth:`, error);
        res.status(500).json({ error: 'Failed to sync user.', details: error.message });
    }
};
