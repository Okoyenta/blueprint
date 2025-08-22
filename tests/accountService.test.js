import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { createAccount, getAccountById, updateAccount, deleteAccount, getAllAccounts } from '../src/services/core/app.js';

// This is now an integration test
describe('Account Service (Integration)', () => {
  
  let testAccountId; // To store the ID of the account created during tests

  const testData = {
    username: `testuser_${Date.now()}`, // Unique username to avoid collisions
    password: 'password123',
    email: `test_${Date.now()}@example.com`,
    proxy: 'http://proxy.test.com',
    is_active: true,
    stage: 'new',
    personaId: null,
  };

  afterAll(async () => {
    // Clean up: delete the account created during the test
    if (testAccountId) {
      await deleteAccount(testAccountId);
      console.log(`Cleaned up test account: ${testAccountId}`);
    }
  });

  it('should create an account in the database', async () => {
    const result = await createAccount(testData);
    
    // Store the ID for other tests and cleanup
    testAccountId = result.id;

    expect(result).toBeDefined();
    expect(result.id).toBe(testAccountId);
    expect(result.username).toBe(testData.username);
  });

  it('should get an account by its ID from the database', async () => {
    expect(testAccountId).toBeDefined(); // Ensure create test ran first
    
    const result = await getAccountById(testAccountId);
    // console.log('Fetched account:', result);

    expect(result).toBeDefined();
    expect(result.id).toBe(testAccountId);
    expect(result.username).toBe(testData.username);
  });

  it('should update an account in the database', async () => {
    expect(testAccountId).toBeDefined();
    const updatedUsername = `updated_${testData.username}`;

    await updateAccount(testAccountId, { username: updatedUsername });
    
    const updatedAccount = await getAccountById(testAccountId);
    expect(updatedAccount.username).toBe(updatedUsername);
  });

  it('should get all accounts from the database', async () => {
    expect(testAccountId).toBeDefined();

    const allAccounts = await getAllAccounts();
    
    expect(Array.isArray(allAccounts)).toBe(true);
    expect(allAccounts.length).toBeGreaterThan(0);
    // Check if our test account is in the list
    const found = allAccounts.some(acc => acc.id === testAccountId);
    expect(found).toBe(true);
  });

  it('should delete an account from the database', async () => {
    expect(testAccountId).toBeDefined();

    await deleteAccount(testAccountId);

    const result = await getAccountById(testAccountId);
    expect(result).toBeNull();

    // Set testAccountId to null so afterAll doesn't try to delete it again
    testAccountId = null;
  });
});