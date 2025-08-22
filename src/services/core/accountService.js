import Account from '../../models/accountsModel.js';

export const createAccount = async (data) => {
    const { username, password, email, proxy, is_active, stage, personaId } = data;
    const account = new Account(username, password, email, proxy, is_active, stage, personaId);
    const accountId = await account.save();
    return { id: accountId, ...account.toPlainObject() };
};

export const getAccountById = async (id) => {
    return await Account.getById(id);
};

export const updateAccount = async (id, data) => {
    return await Account.update(id, data);
};

export const deleteAccount = async (id) => {
    return await Account.delete(id);
};

export const getAllAccounts = async () => {
    return await Account.getAll();
};
