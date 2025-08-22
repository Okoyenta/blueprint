import { Router } from 'express';
import * as personaController from '../controllers/personaController.js';
import verifyFirebaseToken from '../middleware/authMiddleware.js';

const router = Router();

// All routes below will be protected by Firebase token verification
router.use(verifyFirebaseToken);

// Route to create a new persona
router.post('/', personaController.createPersona);

// Route to get all personas for the authenticated user
router.get('/', personaController.getPersonas);

// Route to get a specific persona by ID
router.get('/:personaId', personaController.getPersonaById);

// Route to update an existing persona
router.put('/:personaId', personaController.updatePersona);

// Route to delete a persona
router.delete('/:personaId', personaController.deletePersona);

export default router;
