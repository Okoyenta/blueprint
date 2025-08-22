import MemoryVector from '../../models/memoryVectorsModel.js';

export const createMemoryVector = async (data) => {
    const { user_id, embedding, original_text, type } = data;
    const vector = new MemoryVector(user_id, embedding, original_text, type);
    const vectorId = await vector.save();
    return { id: vectorId, ...vector.toPlainObject() };
};

export const getMemoryVectorById = async (id) => {
    return await MemoryVector.getById(id);
};
