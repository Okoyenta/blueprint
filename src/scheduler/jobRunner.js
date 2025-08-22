import { getDueScheduledJobs, updateScheduledJob } from '../services/core/app.js';
import logger from '../utils/logger.js';
import * as taskHandlers from './taskHandlers.js';

const processJob = async (job) => {
    logger.info(`Processing job ${job.id} of type: ${job.job_type}`);
    await updateScheduledJob(job.id, { status: 'running' });

    try {
        const handler = taskHandlers[job.job_type];
        if (!handler) {
            throw new Error(`No handler found for job type: ${job.job_type}`);
        }

        await handler(job);
        await updateScheduledJob(job.id, { status: 'completed' });
        logger.info(`Job ${job.id} completed successfully.`);

    } catch (error) {
        logger.error(`Error processing job ${job.id}:`, error);
        await updateScheduledJob(job.id, { status: 'failed', error: error.message });
    }
};


export const startJobRunner = (interval = 60000) => { // Default to running every 60 seconds
    logger.info(`Starting job runner with an interval of ${interval}ms...`);

    const run = async () => {
        logger.info('Checking for due jobs...');
        try {
            const dueJobs = await getDueScheduledJobs();
            if (dueJobs.length === 0) {
                logger.info('No due jobs found.');
                return;
            }

            logger.info(`Found ${dueJobs.length} due jobs.`);
            for (const job of dueJobs) {
                await processJob(job);
            }
        } catch (error) {
            logger.error('Error in job runner loop:', error);
        }
    };

    // Run immediately on start, then set the interval
    run();
    setInterval(run, interval);
};
