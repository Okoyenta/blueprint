import { Router } from 'express';
import { syncUserFromFirebaseAuth } from '../../controllers/auth/userSyncController.js';
import authenticateSycn from '../../middleware/authenticateSync.js';

const router = Router();

// Route for syncing user data from Firebase Auth trigger
router.post('/sync', authenticateSycn, syncUserFromFirebaseAuth);

export default router;
