import Cookie from '../../models/cookiesModel.js';

export const createCookie = async (data) => {
    const { account_id, data: cookieData } = data;
    const cookie = new Cookie(account_id, cookieData);
    const cookieId = await cookie.save();
    return { id: cookieId, ...cookie.toPlainObject() };
};

export const getCookieByAccountId = async (accountId) => {
    return await Cookie.getByAccountId(accountId);
};

export const updateCookie = async (id, data) => {
    return await Cookie.update(id, data);
};

export const deleteCookie = async (id) => {
    return await Cookie.delete(id);
};
