import { describe, it, expect, afterAll, beforeAll } from '@jest/globals';
import { createCookie, getCookieByAccountId, updateCookie, deleteCookie } from '../src/services/core/cookieService.js';
import { createAccount, deleteAccount } from '../src/services/core/accountService.js';

describe('Cookie Service (Integration)', () => {
  let testAccountId;
  let testCookieId;

  beforeAll(async () => {
    const account = await createAccount({ username: `cookie_test_${Date.now()}`, password: 'password123', email: `cookie_test_${Date.now()}@example.com`, proxy: 'http://proxy.test.com', is_active: true, stage: 'new' });
    testAccountId = account.id;
  });

  afterAll(async () => {
    if (testCookieId) {
      await deleteCookie(testCookieId);
    }
    if (testAccountId) {
      await deleteAccount(testAccountId);
    }
  });

  it('should create a cookie for an account', async () => {
    const cookieData = { account_id: testAccountId, data: { session: 'abc123xyz' } };
    const result = await createCookie(cookieData);
    testCookieId = result.id;

    expect(result).toBeDefined();
    expect(result.id).toBe(testCookieId);
    expect(result.account_id).toBe(testAccountId);
  });

  it('should get a cookie by account ID', async () => {
    const result = await getCookieByAccountId(testAccountId);
    expect(result).toBeDefined();
    expect(result.id).toBe(testCookieId);
  });

  it('should update a cookie', async () => {
    const newData = { session: 'def456uvw' };
    await updateCookie(testCookieId, { data: newData });
    const updated = await getCookieByAccountId(testAccountId);
    expect(updated.data.session).toBe(newData.session);
  });

  it('should delete a cookie', async () => {
    await deleteCookie(testCookieId);
    const result = await getCookieByAccountId(testAccountId);
    expect(result).toBeNull();
    testCookieId = null;
  });
});
