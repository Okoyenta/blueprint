import Proxy from '../../models/proxiesModel.js';

export const createProxy = async (data) => {
    const { proxy_url, status } = data;
    const proxy = new Proxy(proxy_url, status);
    const proxyId = await proxy.save();
    return { id: proxyId, ...proxy.toPlainObject() };
};

export const getProxyById = async (id) => {
    return await Proxy.getById(id);
};

export const updateProxy = async (id, data) => {
    return await Proxy.update(id, data);
};

export const deleteProxy = async (id) => {
    return await Proxy.delete(id);
};

export const getAllProxies = async () => {
    return await Proxy.getAll();
};
