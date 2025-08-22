import twitterAccountService from '../../services/core/twitterAccountService.js';
import logger from '../../utils/logger.js';

export const addAccount = async (req, res) => {

    if (!req.body) {
        return res.status(400).json({ error: "Request body is required." });
    }

    
    const { username, password, personaId, is_active, stage } = req.body;
    const userId = req.user.id; // From verifyFirebaseToken middleware

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required.' });
    }

    try {
        const account = await twitterAccountService.addTwitterAccount(userId, username, password, personaId, is_active, stage);
        res.status(201).json({ message: 'Twitter account added successfully.', accountId: account.id });
    } catch (error) {
        logger.error(`Error adding Twitter account for user ${userId}:`, error);
        res.status(500).json({ error: 'Failed to add Twitter account.', details: error.message });
    }
};

export const getAccounts = async (req, res) => {
    const userId = req.user.id;

    try {
        const accounts = await twitterAccountService.getTwitterAccountsByUserId(userId);
        res.status(200).json(accounts);
    } catch (error) {
        logger.error(`Error getting Twitter accounts for user ${userId}:`, error);
        res.status(500).json({ error: 'Failed to retrieve Twitter accounts.', details: error.message });
    }
};

export const getAccountById = async (req, res) => {
    const { accountId } = req.params;
    const userId = req.user.id;

    try {
        const account = await twitterAccountService.getTwitterAccountById(accountId, userId);
        if (!account) {
            return res.status(404).json({ error: 'Twitter account not found or unauthorized.' });
        }
        // Filter out sensitive cookieString before sending to client
        const { cookieString, ...rest } = account;
        res.status(200).json(rest);
    } catch (error) {
        logger.error(`Error getting Twitter account ${accountId} for user ${userId}:`, error);
        res.status(500).json({ error: 'Failed to retrieve Twitter account.', details: error.message });
    }
};

export const updateAccount = async (req, res) => {
    const { accountId } = req.params;
    const { password } = req.body; // Only password can be updated for now
    const userId = req.user.id;

    if (!password) {
        return res.status(400).json({ error: 'Password is required for update.' });
    }

    try {
        await twitterAccountService.updateTwitterAccount(accountId, userId, { password });
        res.status(200).json({ message: 'Twitter account updated successfully.' });
    } catch (error) {
        logger.error(`Error updating Twitter account ${accountId} for user ${userId}:`, error);
        if (error.message === 'Twitter account not found or unauthorized.') {
            return res.status(404).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to update Twitter account.', details: error.message });
    }
};

export const deleteAccount = async (req, res) => {
    const { accountId } = req.params;
    const userId = req.user.id;

    try {
        await twitterAccountService.deleteTwitterAccount(accountId, userId);
        res.status(200).json({ message: 'Twitter account deleted successfully.' });
    } catch (error) {
        logger.error(`Error deleting Twitter account ${accountId} for user ${userId}:`, error);
        if (error.message === 'Twitter account not found or unauthorized.') {
            return res.status(404).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to delete Twitter account.', details: error.message });
    }
};
