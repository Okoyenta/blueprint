import ActivityLog from '../../models/activityLogsModel.js';

export const createActivityLog = async (data) => {
    const { account_id, type, tweet_id, status, message } = data;
    const log = new ActivityLog(account_id, type, tweet_id, status, message);
    const logId = await log.save();
    return { id: logId, ...log.toPlainObject() };
};

export const getActivityLogById = async (id) => {
    return await ActivityLog.getById(id);
};

export const getActivityLogsByAccountId = async (accountId) => {
    return await ActivityLog.getByAccountId(accountId);
};
