import { describe, it, expect, afterAll, beforeAll } from '@jest/globals';
import { createScheduledJob, getScheduledJobById, updateScheduledJob, getDueScheduledJobs } from '../src/services/core/scheduledJobService.js';
import { createAccount, deleteAccount } from '../src/services/core/accountService.js';

describe('ScheduledJob Service (Integration)', () => {
  let testAccountId;
  let testJobId;

  beforeAll(async () => {
    const account = await createAccount({ username: `job_test_${Date.now()}`, password: 'password123', email: `job_test_${Date.now()}@example.com`, proxy: 'http://proxy.test.com', is_active: true, stage: 'new' });
    testAccountId = account.id;
  });

  afterAll(async () => {
    if (testAccountId) {
      await deleteAccount(testAccountId);
    }
  });

  it('should create a scheduled job', async () => {
    const jobData = {
      user_id: testAccountId,
      job_type: 'post_tweet',
      payload: { content: 'Hello World' },
      run_at: new Date(Date.now() - 1000), // A time in the past to be "due"
    };
    const result = await createScheduledJob(jobData);
    testJobId = result.id;

    expect(result).toBeDefined();
    expect(result.id).toBe(testJobId);
  });

  it('should get a job by ID', async () => {
    const result = await getScheduledJobById(testJobId);
    expect(result).toBeDefined();
    expect(result.id).toBe(testJobId);
  });
  
  it('should update a job', async () => {
    await updateScheduledJob(testJobId, { status: 'completed' });
    const updated = await getScheduledJobById(testJobId);
    expect(updated.status).toBe('completed');
  });

  it('should get due jobs', async () => {
    // Create a specific job for this test to ensure it's pending
    const dueJobData = {
      user_id: testAccountId,
      job_type: 'post_tweet',
      payload: { content: 'This job should be due' },
      run_at: new Date(Date.now() - 2000), // A time in the past
      status: 'pending',
    };
    const dueJob = await createScheduledJob(dueJobData);

    const results = await getDueScheduledJobs();
    expect(Array.isArray(results)).toBe(true);
    const found = results.some(j => j.id === dueJob.id);
    expect(found).toBe(true);

    // Clean up the specific job created for this test
    await updateScheduledJob(dueJob.id, { status: 'completed' });
  });
});
