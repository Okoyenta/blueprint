import TwitterAccount from '../../models/twitterAccountModel.js';
import { generateCookies } from '../twitter/twitter.js';
import logger from '../../utils/logger.js';

class TwitterAccountService {
    /**
     * Adds a new Twitter account and generates cookies.
     * @param {string} userId - The ID of the user adding the account.
     * @param {string} username - The Twitter username.
     * @param {string} password - The Twitter password.
     * @returns {Promise<object>} The newly created Twitter account object.
     */
    async addTwitterAccount(userId, username, password, personaId, is_active, stage) {
        try {
            // Generate cookies using the Twitter service
            const cookies = await generateCookies(username, password, null, null); // Assuming no 2FA or proxy for now
            const cookieString = JSON.stringify(cookies);

            // Create a new TwitterAccount model instance
            const newAccount = new TwitterAccount(null, userId, username, cookieString, personaId, is_active, stage);
            const accountId = await newAccount.save();

            logger.info(`Twitter account ${username} added for user ${userId} with ID: ${accountId}`);
            return await TwitterAccount.getById(accountId);
        } catch (error) {
            logger.error(`Error adding Twitter account for user ${userId}, username ${username}:`, error);
            throw error;
        }
    }

    /**
     * Retrieves all Twitter accounts for a given user.
     * @param {string} userId - The ID of the user.
     * @returns {Promise<Array<object>>} A list of Twitter account objects (without sensitive cookie data).
     */
    async getTwitterAccountsByUserId(userId) {
        try {
            const accounts = await TwitterAccount.findByUserId(userId);
            // Filter out sensitive cookieString before returning
            return accounts.map(account => {
                const { cookieString, ...rest } = account;
                return rest;
            });
        } catch (error) {
            logger.error(`Error retrieving Twitter accounts for user ${userId}:`, error);
            throw error;
        }
    }

    /**
     * Retrieves a specific Twitter account by its ID, ensuring it belongs to the given user.
     * @param {string} accountId - The ID of the Twitter account.
     * @param {string} userId - The ID of the user requesting the account.
     * @returns {Promise<object|null>} The Twitter account object (including cookie data) or null if not found/authorized.
     */
    async getTwitterAccountById(accountId, userId) {
        try {
            const account = await TwitterAccount.getById(accountId);
            if (!account || account.userId !== userId) {
                return null; // Not found or not authorized
            }
            return account; // Returns full account including cookieString
        } catch (error) {
            logger.error(`Error retrieving Twitter account ${accountId} for user ${userId}:`, error);
            throw error;
        }
    }

    /**
     * Updates an existing Twitter account.
     * @param {string} accountId - The ID of the Twitter account to update.
     * @param {string} userId - The ID of the user updating the account.
     * @param {object} updateData - The data to update (e.g., { password: 'newPass' }).
     * @returns {Promise<string>} A confirmation message.
     */
    async updateTwitterAccount(accountId, userId, updateData) {
        try {
            const account = await this.getTwitterAccountById(accountId, userId); // Re-use for auth check
            if (!account) {
                throw new Error('Twitter account not found or unauthorized.');
            }

            if (updateData.password) {
                // Regenerate cookies if password is provided
                const newCookies = await generateCookies(account.username, updateData.password, null, null);
                updateData.cookieString = JSON.stringify(newCookies);
                delete updateData.password; // Remove password from updateData
            }

            await TwitterAccount.update(accountId, updateData);
            logger.info(`Twitter account ${accountId} updated for user ${userId}.`);
            return "Twitter account updated";
        } catch (error) {
            logger.error(`Error updating Twitter account ${accountId} for user ${userId}:`, error);
            throw error;
        }
    }

    /**
     * Deletes a Twitter account.
     * @param {string} accountId - The ID of the Twitter account to delete.
     * @param {string} userId - The ID of the user deleting the account.
     * @returns {Promise<string>} A confirmation message.
     */
    async deleteTwitterAccount(accountId, userId) {
        try {
            const account = await this.getTwitterAccountById(accountId, userId); // Re-use for auth check
            if (!account) {
                throw new Error('Twitter account not found or unauthorized.');
            }

            await TwitterAccount.delete(accountId);
            logger.info(`Twitter account ${accountId} deleted for user ${userId}.`);
            return "Twitter account deleted";
        } catch (error) {
            logger.error(`Error deleting Twitter account ${accountId} for user ${userId}:`, error);
            throw error;
        }
    }
}

export default new TwitterAccountService();
