import personaService from '../../services/core/personaService.js';
import logger from '../../utils/logger.js';

export const createPersona = async (req, res) => {
    const userId = req.user.id; // From verifyFirebaseToken middleware
    const personaData = req.body;

    if (!personaData.name || !personaData.description) {
        return res.status(400).json({ error: 'Persona name and description are required.' });
    }

    try {
        const persona = await personaService.createPersona(userId, personaData);
        res.status(201).json({ message: 'Persona created successfully.', personaId: persona.id });
    } catch (error) {
        logger.error(`Error creating persona for user ${userId}:`, error);
        res.status(500).json({ error: 'Failed to create persona.', details: error.message });
    }
};

export const getPersonas = async (req, res) => {
    const userId = req.user.id;

    try {
        const personas = await personaService.getPersonasByUserId(userId);
        res.status(200).json(personas);
    } catch (error) {
        logger.error(`Error getting personas for user ${userId}:`, error);
        res.status(500).json({ error: 'Failed to retrieve personas.', details: error.message });
    }
};

export const getPersonaById = async (req, res) => {
    const { personaId } = req.params;
    const userId = req.user.id;

    try {
        const persona = await personaService.getPersonaById(personaId, userId);
        if (!persona) {
            return res.status(404).json({ error: 'Persona not found or unauthorized.' });
        }
        res.status(200).json(persona);
    } catch (error) {
        logger.error(`Error getting persona ${personaId} for user ${userId}:`, error);
        res.status(500).json({ error: 'Failed to retrieve persona.', details: error.message });
    }
};

export const updatePersona = async (req, res) => {
    const { personaId } = req.params;
    const userId = req.user.id;
    const updateData = req.body;

    try {
        await personaService.updatePersona(personaId, userId, updateData);
        res.status(200).json({ message: 'Persona updated successfully.' });
    } catch (error) {
        logger.error(`Error updating persona ${personaId} for user ${userId}:`, error);
        if (error.message === 'Persona not found or unauthorized.') {
            return res.status(404).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to update persona.', details: error.message });
    }
};

export const deletePersona = async (req, res) => {
    const { personaId } = req.params;
    const userId = req.user.id;

    try {
        await personaService.deletePersona(personaId, userId);
        res.status(200).json({ message: 'Persona deleted successfully.' });
    } catch (error) {
        logger.error(`Error deleting persona ${personaId} for user ${userId}:`, error);
        if (error.message === 'Persona not found or unauthorized.') {
            return res.status(404).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to delete persona.', details: error.message });
    }
};
