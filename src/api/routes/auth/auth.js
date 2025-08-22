import { Router } from 'express';
import { signUp, signIn } from '../../controllers/auth/authController.js';
import verifyFirebaseToken from '../../middleware/authMiddleware.js';

const router = Router();

// Route for user sign-up
router.post('/signup', signUp);

// Route for user sign-in
router.post('/signin', signIn);

// Protected route example
router.get('/protected', verifyFirebaseToken, (req, res) => {
    res.status(200).json({ message: 'You have access to protected data!', user: req.user });
});

export default router;
