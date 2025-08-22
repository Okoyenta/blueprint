import { describe, it, expect, afterAll, beforeAll } from '@jest/globals';
import { createInteraction, getInteractionById, getInteractionsByUserId } from '../src/services/core/interactionService.js';
import { createAccount, deleteAccount } from '../src/services/core/accountService.js';

describe('Interaction Service (Integration)', () => {
  let testAccountId;
  let testInteractionId;

  beforeAll(async () => {
    const account = await createAccount({ username: `interaction_test_${Date.now()}`, password: 'password123', email: `interaction_test_${Date.now()}@example.com`, proxy: 'http://proxy.test.com', is_active: true, stage: 'new' });
    testAccountId = account.id;
  });

  afterAll(async () => {
    if (testAccountId) {
      await deleteAccount(testAccountId);
    }
  });

  it('should create an interaction', async () => {
    const interactionData = {
      user_id: testAccountId,
      type: 'retweet',
      twitter_post_id: '67890',
      target_user: 'targetuser123',
      status: 'success',
    };
    const result = await createInteraction(interactionData);
    testInteractionId = result.id;

    expect(result).toBeDefined();
    expect(result.id).toBe(testInteractionId);
  });

  it('should get an interaction by ID', async () => {
    const result = await getInteractionById(testInteractionId);
    expect(result).toBeDefined();
    expect(result.id).toBe(testInteractionId);
  });

  it('should get interactions by user ID', async () => {
    const results = await getInteractionsByUserId(testAccountId);
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBeGreaterThan(0);
  });
});
