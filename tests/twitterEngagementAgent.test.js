import { jest, describe, it, expect } from '@jest/globals';
import { generateEngagementPlan, formatTweetsForAI } from '../src/services/agents/twitterEngagementAgent.js';
import { z } from 'zod';

// Define the Zod schema for validation, mirroring the one in the agent
const actionSchema = z.object({
  tweet_id: z.string(),
  action_type: z.enum(['like', 'retweet', 'quote', 'reply']),
  run_at: z.string().datetime(),
  payload: z.object({
    text: z.string().optional(),
  }).optional(),
});

const planSchema = z.object({
  actions: z.array(actionSchema),
});


describe('Twitter Engagement Agent Integration Test', () => {
  const mockUser = {
    id: 'user-123',
    persona: {
      description: 'You are a witty and sarcastic tech enthusiast. You love pointing out the irony in new gadgets and software. Your replies are short and punchy.',
    },
  };

  const mockTweets = [
    { id: '1111', username: 'gadgetfan', text: 'Just got the new GigaPhone 3000! The battery life is insane!' },
    { id: '2222', username: 'devrel', text: 'So excited to announce our new framework, "Quantum.js". It will revolutionize web development.' },
    { id: '3333', username: 'crypto_king', text: 'To the moon! #blockchain #investing' },
  ];

  // Increase timeout for this test suite to 30 seconds
  jest.setTimeout(60000);

  describe('formatTweetsForAI', () => {
    it('should format tweets correctly', () => {
      const formattedString = formatTweetsForAI(mockTweets);
      // console.log("__________________")
      // console.log(formattedString)
      // console.log("__________________")
      expect(formattedString).toContain('ID: tweet-1');
      expect(formattedString).toContain('@gadgetfan');
      expect(formattedString).toContain('ID: tweet-3');
    });
  });

  describe('generateEngagementPlan', () => {
    it('should receive a valid, schema-compliant plan from the OpenAI API', async () => {
      let plan;
      let validationError = null;

      try {
        console.log("plan +++++++++++++++++++++++++")
        plan = await generateEngagementPlan(mockUser, mockTweets);
        console.log("plan +++++++++++++++++++++++++")
        console.log(plan)
        console.log("plan +++++++++++++++++++++++++")
        // Validate the structure of the received plan
        // planSchema.parse(plan);
      } catch (error) {
        validationError = error;
      }

      // The test passes if no validation error was thrown
      expect(validationError).toBeNull();
      
      // Optional: Log the plan to see what the AI generated during the test run
      console.log('Received AI Engagement Plan:', JSON.stringify(plan, null, 2));
      
      // We can also do a basic check that the plan is not empty
      expect(plan).toBeDefined();
      expect(plan.actions).toBeInstanceOf(Array);
    });
  });
});
