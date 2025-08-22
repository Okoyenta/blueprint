import User from '../../models/usersModel.js';
import logger from '../../utils/logger.js';
import { Timestamp } from 'firebase-admin/firestore';

/**
 * Creates a new user in Firestore.
 * @param {object} userData - The user's data.
 * @param {string} userData.email - The user's email.
 * @param {string|null} userData.googleId - The user's Google ID.
 * @param {string|null} userData.displayName - The user's display name.
 * @param {string|null} userData.profilePictureUrl - The user's profile picture URL.
 * @param {string} userData.firebaseUid - The user's Firebase UID.
 * @returns {Promise<object>} The newly created user object.
 */
export const createUser = async (userData) => {
    try {
        const { email, googleId, displayName, profilePictureUrl, firebaseUid, role } = userData;
        const newUser = new User(null, googleId, email, displayName, profilePictureUrl, role); // Pass null for ID as it's auto-generated
        newUser.firebaseUid = firebaseUid;
        const userId = await newUser.save();
        return await User.getById(userId);
    } catch (error) {
        logger.error(`Error creating user: ${error.message}`);
        throw error;
    }
};

/**
 * Finds a user by their email.
 * @param {string} email - The user's email.
 * @returns {Promise<object|null>} The user object or null if not found.
 */
export const getUserByEmail = async (email) => {
    return await User.findByEmail(email);
};

/**
 * Finds a user by their Google ID.
 * @param {string} googleId - The user's Google ID.
 * @returns {Promise<object|null>} The user object or null if not found.
 */
export const getUserByGoogleId = async (googleId) => {
    return await User.findByGoogleId(googleId);
};

/**
 * Updates a user's data.
 * @param {string} userId - The user's ID (email).
 * @param {object} data - The data to update.
 * @returns {Promise<string>} A confirmation message.
 */
export const updateUser = async (userId, data) => {
    return await User.update(userId, data);
};

/**
 * Updates the last login time for a user.
 * @param {string} userId - The user's ID (email).
 * @returns {Promise<void>}
 */
export const updateUserLastLogin = async (userId) => {
    try {
        await User.update(userId, { lastLogin: Timestamp.now() });
    } catch (error) {
        logger.error(`Error updating last login for user ${userId}: ${error.message}`);
        throw error;
    }
};

/**
 * Deletes a user by their ID.
 * @param {string} userId - The ID of the user to delete.
 * @returns {Promise<string>} A confirmation message.
 */
export const deleteUser = async (userId) => {
    try {
        return await User.delete(userId);
    } catch (error) {
        logger.error(`Error deleting user ${userId}: ${error.message}`);
        throw error;
    }
};
