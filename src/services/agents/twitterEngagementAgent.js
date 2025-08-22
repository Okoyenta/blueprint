// import OpenAI from 'openai';
// import { z } from 'zod';
// import {
//   scheduleLike,
//   scheduleRetweet,
//   scheduleQuote,
//   scheduleReply
// } from '../twitter/twitterScheduler.js';
// import logger from '../../utils/logger.js';
// import { geminiClient } from "../../adapters/gemini/index.js"

// // const openai = new OpenAI({
// //   apiKey: process.env.OPENAI_API_KEY,
// // });

// const openai = geminiClient;

// // Zod schema for validating the AI's output
// const actionSchema = z.object({
//   tweet_id: z.string().describe('The ID of the tweet to act on (e.g., "tweet-1").'),
//   action_type: z.enum(['like', 'retweet', 'quote', 'reply']),
//   run_at: z.string().datetime().describe('The ISO 8601 timestamp for when the action should occur.'),
//   payload: z.object({
//     text: z.string().optional().describe('The content for a quote or reply.'),
//   }).optional(),
// });

// const planSchema = z.object({
//   actions: z.array(actionSchema),
// });

// /**
//  * Formats a list of raw tweet objects into a clean string for the AI.
//  * @param {Array<object>} tweets - The list of tweets.
//  * @returns {string} A formatted string representing the tweets.
//  */
// export const formatTweetsForAI = (tweets) => {
//   return tweets.map((tweet, index) => `
// ---
// ID: tweet-${index + 1}
// Username: @${tweet.username}
// Content: ${tweet.text}
// ---
// `).join('');
// };

// const getMasterPrompt = (persona, formattedTweets, tweets) => {
//   return `
// You are an autonomous Twitter AI agent. Your personality is defined by the following persona:
// ${persona.description}

// Your task is to analyze the following ${tweets.length} tweets and generate a JSON object containing a plan for how to engage with them.
// ${formattedTweets}

// Here are your instructions:
// 1.  **Analyze:** Read through all the tweets and understand their content and tone.
// 2.  **Decide:** Based on your persona, decide which tweets you want to like, retweet, quote, or reply to. It is not necessary to engage with every tweet.
// 3.  **Generate Content:** For quotes and replies, you must generate original, engaging content that reflects your persona.
// 4.  **Schedule:** For every action you decide to take, you must schedule it to run at a specific time within the next hour. Distribute the actions naturally over the hour.
// 5.  **Output:** You must output ONLY a single JSON object that conforms to the following structure. Do not include any other text, explanations, or markdown formatting.

// {
//   "actions": [
//     {
//       "tweet_id": "string",
//       "action_type": "'like' | 'retweet' | 'quote' | 'reply'",
//       "run_at": "ISO 8601 string",
//       "payload": {
//         "text": "string for quote or reply"
//       }
//     }
//   ]
// }

// Review your persona and the tweets, then generate the JSON engagement plan.
// `;
// };

// export const runEngagementCycle = async (user, tweets) => {
//   logger.info(`Starting engagement cycle for user ${user.id} with ${tweets.length} tweets.`);

//   const tweetIdMap = new Map(tweets.map((tweet, index) => [`tweet-${index + 1}`, tweet.id]));
  
//   const formattedTweets = formatTweetsForAI(tweets);
//   const prompt = getMasterPrompt(user.persona, formattedTweets, tweets);

//   const response = await openai.chat.completions.create({
//     model: 'gpt-4-turbo-preview',
//     messages: [{ role: 'user', content: prompt }],
//     response_format: { type: 'json_object' },
//   });

//   const rawPlan = response.choices[0].message.content;
//   logger.info('AI generated a raw plan.');

//   try {
//     const plan = planSchema.parse(JSON.parse(rawPlan));
//     logger.info(`Plan validated successfully with ${plan.actions.length} actions.`);

//     for (const action of plan.actions) {
//       const runAt = new Date(action.run_at);
//       const internalId = action.tweet_id;
//       const realTweetId = tweetIdMap.get(internalId);

//       if (!realTweetId) {
//         logger.warn(`AI returned action for unknown internal tweet ID: ${internalId}`);
//         continue;
//       }

//       switch (action.action_type) {
//         case 'like':
//           await scheduleLike(user.id, runAt, { tweetId: realTweetId });
//           break;
//         case 'retweet':
//           await scheduleRetweet(user.id, runAt, { tweetId: realTweetId });
//           break;
//         case 'quote':
//           await scheduleQuote(user.id, runAt, { tweetId: realTweetId, text: action.payload.text });
//           break;
//         case 'reply':
//           await scheduleReply(user.id, runAt, { tweetId: realTweetId, text: action.payload.text });
//           break;
//       }
//     }
//     logger.info('Successfully scheduled all actions from the AI plan.');
//     return plan;
//   } catch (error) {
//     logger.error('Failed to validate or process the AI plan:', error);
//     throw error;
//   }
// };


import OpenAI from 'openai';
import { z } from 'zod';
import {
  scheduleLike,
  scheduleRetweet,
  scheduleQuote,
  scheduleReply
} from '../twitter/twitterScheduler.js';
import logger from '../../utils/logger.js';
import { geminiClient } from "../../adapters/gemini/index.js"

// const openai = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY,
// });

const openai = geminiClient;

// Zod schema for validating the AI's output
const actionSchema = z.object({
  tweet_id: z.string().describe('The ID of the tweet to act on (e.g., "tweet-1").'),
  action_type: z.enum(['like', 'retweet', 'quote', 'reply']),
  run_at: z.string().datetime().describe('The ISO 8601 timestamp for when the action should occur.'),
  payload: z.object({
    text: z.string().optional().describe('The content for a quote or reply.'),
  }).optional(),
});

const planSchema = z.object({
  actions: z.array(actionSchema),
});

/**
 * Formats a list of raw tweet objects into a clean string for the AI.
 * @param {Array<object>} tweets - The list of tweets.
 * @returns {string} A formatted string representing the tweets.
 */
export const formatTweetsForAI = (tweets) => {
  return tweets.map((tweet, index) => `
---
ID: tweet-${index + 1}
Username: @${tweet.username}
Content: ${tweet.text}
---
`).join('');
};

const getMasterPrompt = (persona, formattedTweets, tweets) => {
  return `
You are an autonomous Twitter AI agent. Your personality is defined by the following persona:
${persona.description}

Your task is to analyze the following ${tweets.length} tweets and generate a JSON object containing a plan for how to engage with them.
${formattedTweets}

Here are your instructions:
1.  **Analyze:** Read through all the tweets and understand their content and tone.
2.  **Decide:** Based on your persona, decide which tweets you want to like, retweet, quote, or reply to. It is not necessary to engage with every tweet.
3.  **Generate Content:** For quotes and replies, you must generate original, engaging content that reflects your persona.
4.  **Schedule:** For every action you decide to take, you must schedule it to run at a specific time within the next hour. Distribute the actions naturally over the hour.
5.  **Output:** You must output ONLY a single JSON object that conforms to the following structure. Do not include any other text, explanations, or markdown formatting.

{
  "actions": [
    {
      "tweet_id": "string",
      "action_type": "'like' | 'retweet' | 'quote' | 'reply'",
      "run_at": "ISO 8601 string",
      "payload": {
        "text": "string for quote or reply"
      }
    }
  ]
}

Review your persona and the tweets, then generate the JSON engagement plan.
`;
};

export const generateEngagementPlan = async (user, tweets) => {
  logger.info(`Generating engagement plan for user ${user.id}`);
  
  const formattedTweets = formatTweetsForAI(tweets);
  const prompt = getMasterPrompt(user.persona, formattedTweets, tweets);

  const response = await openai.chat.completions.create({
    // model: 'gpt-4-turbo-preview',
    model: "gemini-2.0-flash-lite",
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
  });

  const rawPlan = response.choices[0].message.content;
  logger.info('AI generated a raw plan.');

  try {
    const plan = planSchema.parse(JSON.parse(rawPlan));
    logger.info(`Plan validated successfully with ${plan.actions.length} actions.`);
    return plan;
  } catch (error) {
    logger.error('Failed to validate the AI plan:', error);
    throw error;
  }
};

export const runEngagementCycle = async (user, tweets) => {
  logger.info(`Starting engagement cycle for user ${user.id} with ${tweets.length} tweets.`);

  const plan = await generateEngagementPlan(user, tweets);
  
  if (!plan) {
    logger.warn('Engagement plan generation failed. Aborting cycle.');
    return;
  }

  const tweetIdMap = new Map(tweets.map((tweet, index) => [`tweet-${index + 1}`, tweet.id]));

  for (const action of plan.actions) {
    const runAt = new Date(action.run_at);
    const internalId = action.tweet_id;
    const realTweetId = tweetIdMap.get(internalId);

    if (!realTweetId) {
      logger.warn(`AI returned action for unknown internal tweet ID: ${internalId}`);
      continue;
    }

    switch (action.action_type) {
      case 'like':
        await scheduleLike(user.id, runAt, { tweetId: realTweetId });
        break;
      case 'retweet':
        await scheduleRetweet(user.id, runAt, { tweetId: realTweetId });
        break;
      case 'quote':
        await scheduleQuote(user.id, runAt, { tweetId: realTweetId, text: action.payload.text });
        break;
      case 'reply':
        await scheduleReply(user.id, runAt, { tweetId: realTweetId, text: action.payload.text });
        break;
    }
  }
  logger.info('Successfully scheduled all actions from the AI plan.');
};
