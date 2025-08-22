import Persona from '../../models/personasModel.js';
import logger from '../../utils/logger.js';

class PersonaService {
    /**
     * Creates a new persona for a user.
     * @param {string} userId - The ID of the user creating the persona.
     * @param {object} personaData - The data for the new persona.
     * @returns {Promise<object>} The newly created persona object.
     */
    async createPersona(userId, personaData) {
        try {
            const { accountId, name, description, tone_and_style, core_topics, engagement_strategy, system_prompts, is_active } = personaData;
            const newPersona = new Persona(userId, accountId, name, description, tone_and_style, core_topics, engagement_strategy, system_prompts, is_active);
            const personaId = await newPersona.save();
            logger.info(`Persona '${name}' created for user ${userId} with ID: ${personaId}`);
            return await Persona.getById(personaId);
        } catch (error) {
            logger.error(`Error creating persona for user ${userId}:`, error);
            throw error;
        }
    }

    /**
     * Retrieves all personas for a given user.
     * @param {string} userId - The ID of the user.
     * @returns {Promise<Array<object>>} A list of persona objects.
     */
    async getPersonasByUserId(userId) {
        try {
            const personas = await Persona.findByUserId(userId);
            return personas;
        } catch (error) {
            logger.error(`Error retrieving personas for user ${userId}:`, error);
            throw error;
        }
    }

    /**
     * Retrieves a specific persona by its ID, ensuring it belongs to the given user.
     * @param {string} personaId - The ID of the persona.
     * @param {string} userId - The ID of the user requesting the persona.
     * @returns {Promise<object|null>} The persona object or null if not found/authorized.
     */
    async getPersonaById(personaId, userId) {
        try {
            const persona = await Persona.getById(personaId);
            if (!persona || persona.userId !== userId) {
                return null; // Not found or not authorized
            }
            return persona;
        } catch (error) {
            logger.error(`Error retrieving persona ${personaId} for user ${userId}:`, error);
            throw error;
        }
    }

    /**
     * Updates an existing persona.
     * @param {string} personaId - The ID of the persona to update.
     * @param {string} userId - The ID of the user updating the persona.
     * @param {object} updateData - The data to update.
     * @returns {Promise<string>} A confirmation message.
     */
    async updatePersona(personaId, userId, updateData) {
        try {
            const persona = await this.getPersonaById(personaId, userId); // Re-use for auth check
            if (!persona) {
                throw new Error('Persona not found or unauthorized.');
            }

            await Persona.update(personaId, updateData);
            logger.info(`Persona ${personaId} updated for user ${userId}.`);
            return "Persona updated";
        } catch (error) {
            logger.error(`Error updating persona ${personaId} for user ${userId}:`, error);
            throw error;
        }
    }

    /**
     * Deletes a persona.
     * @param {string} personaId - The ID of the persona to delete.
     * @param {string} userId - The ID of the user deleting the persona.
     * @returns {Promise<string>} A confirmation message.
     */
    async deletePersona(personaId, userId) {
        try {
            const persona = await this.getPersonaById(personaId, userId); // Re-use for auth check
            if (!persona) {
                throw new Error('Persona not found or unauthorized.');
            }

            await Persona.delete(personaId);
            logger.info(`Persona ${personaId} deleted for user ${userId}.`);
            return "Persona deleted";
        } catch (error) {
            logger.error(`Error deleting persona ${personaId} for user ${userId}:`, error);
            throw error;
        }
    }
}

export default new PersonaService();