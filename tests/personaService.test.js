import { describe, it, expect, afterAll, beforeAll } from '@jest/globals';
import { createPersona, getPersonaById, getPersonaByAccountId, updatePersona, deletePersona, getAllPersonas } from '../src/services/core/personaService.js';
import { createAccount, deleteAccount } from '../src/services/core/accountService.js';

describe('Persona Service (Integration)', () => {
  let testAccountId;
  let testPersonaId;

  const accountData = {
    username: `testuser_persona_${Date.now()}`,
    password: 'password123',
    email: `test_persona_${Date.now()}@example.com`,
  };

  beforeAll(async () => {
    // Create a dummy account to associate the persona with
    const account = await createAccount(accountData);
    testAccountId = account.id;
  });

  afterAll(async () => {
    // Clean up: delete the persona and the account
    if (testPersonaId) {
      await deletePersona(testPersonaId);
    }
    if (testAccountId) {
      await deleteAccount(testAccountId);
    }
  });

  it('should create a persona', async () => {
    const personaData = {
      accountId: testAccountId,
      name: 'Test Persona',
      description: 'A persona for testing',
      tone_and_style: ['witty', 'informative'],
      core_topics: ['testing', 'jest'],
    };
    const result = await createPersona(personaData);
    testPersonaId = result.id;

    expect(result).toBeDefined();
    expect(result.id).toBe(testPersonaId);
    expect(result.name).toBe(personaData.name);
    expect(result.accountId).toBe(testAccountId);
  });

  it('should get a persona by ID', async () => {
    const result = await getPersonaById(testPersonaId);
    expect(result).toBeDefined();
    expect(result.id).toBe(testPersonaId);
  });

  it('should get a persona by Account ID', async () => {
    const result = await getPersonaByAccountId(testAccountId);
    expect(result).toBeDefined();
    expect(result.id).toBe(testPersonaId);
    expect(result.accountId).toBe(testAccountId);
  });

  it('should update a persona', async () => {
    const newName = 'Updated Test Persona';
    await updatePersona(testPersonaId, { name: newName });
    const updated = await getPersonaById(testPersonaId);
    expect(updated.name).toBe(newName);
  });

  it('should get all personas', async () => {
    const results = await getAllPersonas();
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBeGreaterThan(0);
    const found = results.some(p => p.id === testPersonaId);
    expect(found).toBe(true);
  });

  it('should delete a persona', async () => {
    await deletePersona(testPersonaId);
    const result = await getPersonaById(testPersonaId);
    expect(result).toBeNull();
    testPersonaId = null; // Prevent afterAll from trying to delete again
  });
});
