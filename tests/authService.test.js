import { describe, it, expect, afterAll } from '@jest/globals';
import { findOrCreateUser, deleteUser } from '../src/services/core/authService.js';
import User from '../src/models/usersModel.js';

describe('Auth Service with Google Sign-In (Integration)', () => {
    const testGoogleProfile = {
        googleId: `google_${Date.now()}`,
        email: `test_${Date.now()}@gmail.com`,
        displayName: 'Test User',
        profilePictureUrl: 'http://example.com/avatar.jpg',
    };
    let testUserId; // This will be the email

    afterAll(async () => {
        // Clean up the created user
        if (testUserId) {
            await deleteUser(testUserId);
            console.log(`Cleaned up test user: ${testUserId}`);
        }
    });

    it('should create a new user when they sign in for the first time', async () => {
        const result = await findOrCreateUser(testGoogleProfile);
        testUserId = result.id; // The ID is the email

        expect(result).toBeDefined();
        expect(result.id).toBe(testGoogleProfile.email);
        expect(result.googleId).toBe(testGoogleProfile.googleId);
        expect(result.displayName).toBe(testGoogleProfile.displayName);
        expect(result.accountIds).toEqual([]);
    });

    it('should find an existing user and update their last login time', async () => {
        // Get the original user to check the lastLogin time
        const originalUser = await User.findByEmail(testGoogleProfile.email);
        
        // Wait a moment to ensure the timestamp changes
        await new Promise(resolve => setTimeout(resolve, 10));

        const result = await findOrCreateUser(testGoogleProfile);

        expect(result).toBeDefined();
        expect(result.id).toBe(originalUser.id);
        
        // Check that lastLogin has been updated
        const originalLogin = originalUser.lastLogin.toMillis();
        const newLogin = result.lastLogin.toMillis();
        expect(newLogin).toBeGreaterThan(originalLogin);
    });
});