import { describe, it, expect, afterAll, beforeAll } from '@jest/globals';
import { createActivityLog, getActivityLogById, getActivityLogsByAccountId } from '../src/services/core/activityLogService.js';
import { createAccount, deleteAccount } from '../src/services/core/accountService.js';

describe('ActivityLog Service (Integration)', () => {
  let testAccountId;
  let testLogId;

  beforeAll(async () => {
    const account = await createAccount({ username: `log_test_${Date.now()}`, password: 'password123', email: `log_test_${Date.now()}@example.com`, proxy: 'http://proxy.test.com', is_active: true, stage: 'new' });
    testAccountId = account.id;
  });

  afterAll(async () => {
    // No need to delete logs, but we delete the account
    if (testAccountId) {
      await deleteAccount(testAccountId);
    }
  });

  it('should create an activity log', async () => {
    const logData = {
      account_id: testAccountId,
      type: 'like',
      tweet_id: '12345',
      status: 'success',
      message: 'Liked a tweet'
    };
    const result = await createActivityLog(logData);
    testLogId = result.id;

    expect(result).toBeDefined();
    expect(result.id).toBe(testLogId);
    expect(result.type).toBe('like');
  });

  it('should get a log by ID', async () => {
    const result = await getActivityLogById(testLogId);
    expect(result).toBeDefined();
    expect(result.id).toBe(testLogId);
  });

  it('should get logs by account ID', async () => {
    const results = await getActivityLogsByAccountId(testAccountId);
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBeGreaterThan(0);
  });
});
