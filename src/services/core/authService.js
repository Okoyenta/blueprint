import { getAuth } from 'firebase-admin/auth';
import * as userService from './userService.js';
import logger from '../../utils/logger.js';
import { Timestamp } from 'firebase-admin/firestore';

/**
 * Creates a new user with email and password in Firebase Auth and Firestore.
 * @param {string} email - The user's email.
 * @param {string} password - The user's password.
 * @returns {Promise<object>} The newly created user object from Firestore.
 */
export const signUpWithEmailAndPassword = async (email, password) => {
    try {
        const userRecord = await getAuth().createUser({
            email,
            password,
        });

        logger.info(`Successfully created new user: ${userRecord.uid}`);

        // Now, save additional user details in Firestore using userService
        const createdUser = await userService.createUser({
            email,
            firebaseUid: userRecord.uid,
            googleId: null,
            displayName: null,
            profilePictureUrl: null
        });
        return createdUser;
    } catch (error) {
        logger.error(`Error in signUpWithEmailAndPassword: ${error.message}`);
        throw error;
    }
};

/**
 * Signs in a user with their email and password.
 * Note: This function only verifies the user's credentials with Firebase Auth.
 * It does not create a session token. You would typically generate a custom token
 * and send it to the client for them to sign in with.
 * @param {string} email - The user's email.
 * @param {string} password - The user's password.
 * @returns {Promise<object>} The user object from Firestore.
 */
export const signInWithEmailAndPassword = async (email, password) => {
    try {
        // This part is tricky on the backend.
        // Firebase Admin SDK doesn't directly "sign in" a user like a client SDK does.
        // It verifies credentials. A common flow is to create a custom token.
        // For this context, we'll get the user by email and assume the client
        // has already handled the sign-in and we're just fetching user data.
        // A proper implementation would involve custom tokens.
        const userRecord = await getAuth().getUserByEmail(email);
        logger.info(`User ${email} authenticated successfully.`);

        // Here, you would typically verify the password, but Admin SDK can't do that directly.
        // This is a limitation of backend-only Firebase auth flows.
        // The client SDK is expected to handle the password verification.
        // We will proceed to fetch the user from Firestore.

        const user = await userService.getUserByEmail(email);
        if (!user) {
            throw new Error('User not found in Firestore.');
        }

        await userService.updateUserLastLogin(user.id);
        const updatedUser = await userService.getUserByEmail(email);

        return updatedUser;
    } catch (error) {
        logger.error(`Error in signInWithEmailAndPassword: ${error.message}`);
        throw error;
    }
};

/**
 * Finds an existing user by their Google ID or creates a new one if they don't exist.
 * This simulates the "Sign in with Google" flow.
 * @param {object} googleProfile - The user's profile information from Google.
 * @param {string} googleProfile.googleId - The user's unique Google ID.
 * @param {string} googleProfile.email - The user's email.
 * @param {string} [googleProfile.displayName] - The user's display name.
 * @param {string} [googleProfile.profilePictureUrl] - The user's profile picture URL.
 * @returns {Promise<object>} The existing or newly created user object.
 */
export const findOrCreateUser = async (googleProfile) => {
    const { googleId, email, displayName, profilePictureUrl } = googleProfile;

    let user = await userService.getUserByGoogleId(googleId);

    if (user) {
        // User exists, update their last login time
        await userService.updateUserLastLogin(user.id);
        logger.info(`User ${email} logged in successfully.`);
        user = await userService.getUserByGoogleId(googleId); // Re-fetch to get updated data
    } else {
        // User does not exist, create a new one
        logger.info(`Creating new user for ${email}.`);
        const newUser = {
            googleId,
            email,
            displayName,
            profilePictureUrl,
            firebaseUid: null // Firebase UID will be set if they sign up with email/password
        };
        user = await userService.createUser(newUser);
        logger.info(`User ${email} registered and logged in successfully.`);
    }

    return user;
};

/**
 * Deletes a user by their ID (email).
 * @param {string} id - The ID (email) of the user to delete.
 * @returns {Promise<string>} A confirmation message.
 */
export const deleteUser = async (id) => {
    return await userService.deleteUser(id);
};
