import Interaction from '../../models/interactionsModel.js';

export const createInteraction = async (data) => {
    const { user_id, twitter_post_id, type, target_user, content, status } = data;
    const interaction = new Interaction(user_id, twitter_post_id, type, target_user, content, status);
    const interactionId = await interaction.save();
    return { id: interactionId, ...interaction.toPlainObject() };
};

export const getInteractionById = async (id) => {
    return await Interaction.getById(id);
};

export const getInteractionsByUserId = async (userId) => {
    return await Interaction.getByUserId(userId);
};
