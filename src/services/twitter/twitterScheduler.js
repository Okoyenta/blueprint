import { createScheduledJob } from '../core/app.js';
import logger from '../../utils/logger.js';

const scheduleJob = async (userId, jobType, runAt, payload = {}) => {
  try {
    const jobData = {
      user_id: userId,
      job_type: jobType,
      payload,
      run_at: runAt,
      status: 'pending'
    };
    const job = await createScheduledJob(jobData);
    logger.info(`Scheduled '${jobType}' job ${job.id} for user ${userId} to run at ${runAt.toISOString()}`);
    return job;
  } catch (error) {
    logger.error(`Error scheduling '${jobType}' for user ${userId}:`, error);
    throw error;
  }
};

export const scheduleFetchHomeTimeline = (userId, runAt) => scheduleJob(userId, 'fetch_home_timeline', runAt);
export const schedulePostTweet = (userId, runAt, payload) => scheduleJob(userId, 'post_tweet', runAt, payload);
export const scheduleCheckMentions = (userId, runAt) => scheduleJob(userId, 'check_mentions', runAt);
export const scheduleEngageWithTopic = (userId, runAt, payload) => scheduleJob(userId, 'engage_with_topic', runAt, payload);
export const scheduleLike = (userId, runAt, payload) => scheduleJob(userId, 'like', runAt, payload);
export const scheduleRetweet = (userId, runAt, payload) => scheduleJob(userId, 'retweet', runAt, payload);
export const scheduleQuote = (userId, runAt, payload) => scheduleJob(userId, 'quote', runAt, payload);
export const scheduleReply = (userId, runAt, payload) => scheduleJob(userId, 'reply', runAt, payload);

