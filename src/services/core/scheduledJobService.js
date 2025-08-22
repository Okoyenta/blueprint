import ScheduledJob from '../../models/scheduledJobsModel.js';

export const createScheduledJob = async (data) => {
    const { user_id, job_type, payload, run_at, status } = data;
    const job = new ScheduledJob(user_id, job_type, payload, run_at, status);
    const jobId = await job.save();
    return { id: jobId, ...job.toPlainObject() };
};

export const getScheduledJobById = async (id) => {
    return await ScheduledJob.getById(id);
};

export const updateScheduledJob = async (id, data) => {
    return await ScheduledJob.update(id, data);
};

export const getDueScheduledJobs = async () => {
    return await ScheduledJob.getDueJobs();
};
