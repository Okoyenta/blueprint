import { Router } from 'express';
import * as twitterAccountController from '../controllers/twitterAccountController.js';
import verifyFirebaseToken from '../middleware/authMiddleware.js';

const router = Router();

// All routes below will be protected by Firebase token verification
router.use(verifyFirebaseToken);

// Route to add a new Twitter account
router.post('/', twitterAccountController.addAccount);

// Route to get all Twitter accounts for the authenticated user
router.get('/', twitterAccountController.getAccounts);

// Route to get a specific Twitter account by ID
router.get('/:accountId', twitterAccountController.getAccountById);

// Route to update an existing Twitter account
router.put('/:accountId', twitterAccountController.updateAccount);

// Route to delete a Twitter account
router.delete('/:accountId', twitterAccountController.deleteAccount);

export default router;
