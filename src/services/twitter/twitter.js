import { Scraper } from 'ks-twitter-agent';
import * as tough from 'tough-cookie';
import logger from '../../utils/logger.js';

/**
 * Generates Twitter authentication cookies by logging in with a username and password.
 * @param {string} username - The user's Twitter username.
 * @param {string} password - The user's Twitter password.
 * @param {string} [proxy] - Optional proxy URL.
 * @returns {Promise<string>} A promise that resolves with the cookie string.
 */
export async function generateCookies(username, password, auth, proxy) {
  try {
    if (!username || !password) {
      logger.error("Username and password are required to generate cookies.");
      throw new Error("Username and password are required to generate cookies.");
    }
    // Initialize the Scraper with optional proxy
    const scraper = new Scraper({ proxy });

    await scraper.login(username, password, auth);

    const isLoggedIn = await scraper.isLoggedIn();

    if (isLoggedIn) {
      logger.info('Login successful. Cookies will be generated.');
    } else {
      logger.error('Login failed. Please check your credentials.');
      throw new Error('Login failed. Please check your credentials.');
    }

    //Get cookies after login
    const cookies = await scraper.getCookies();

    if (!cookies || cookies.length === 0) {
      logger.error('No cookies were generated. Please check your login credentials.');
      throw new Error('No cookies were generated. Please check your login credentials.');
    }

    logger.info('Cookies generated successfully:', cookies);

    return cookies;
  } catch (error) {
    logger.error('An error occurred while generating cookies:', error);
    throw error;
  }
}

export class TwitterAgent {
  /**
   * Creates an instance of TwitterAgent.
   * @param {string} cookieString - The authentication cookie string.
   * @param {string} [proxy] - Optional proxy URL.
   */
  constructor(cookies, proxy) {
    if (!cookies) {
      logger.error("Cookies are required to initialize TwitterAgent.");
      throw new Error("cookies are required to initialize TwitterAgent.");
    }
    this.cookies = cookies;
    this.proxy = proxy;
    this.scraper = null; // Will be initialized asynchronously
  }

  /**
   * Asynchronously initializes the scraper instance.
   * This method should be called after the constructor.
   * @returns {Promise<void>}
   */
  async init() {
    try {

      // Convert cookies to an array of detailed cookie strings using reduce
      const parsedCookies = this.cookies.reduce((acc, current) => {
        try {
          const cookie = tough.Cookie.fromJSON(current);
          if (!cookie) throw new Error('Invalid cookie format');

          // Force domain to x.com (Twitter)
          cookie.domain = '.x.com';

          const cookieStr = `${cookie.key}=${cookie.value}; Domain=${cookie.domain}; Path=${cookie.path || '/'}; ${cookie.secure ? 'Secure;' : ''} ${cookie.httpOnly ? 'HttpOnly;' : ''} SameSite=${cookie.sameSite}`;
          acc.push(cookieStr);
        } catch (e) {
          logger.warn('Skipping invalid cookie:', current);
          // return acc; // Skip invalid cookies without throwing an error
        }
        return acc;
      }, []);

      this.scraper = new Scraper({ proxy: this.proxy });

      await this.scraper.setCookies(parsedCookies);

      if (await this.scraper.isLoggedIn()) {
        logger.info('TwitterAgent initialized successfully with valid cookies.');
        // console.log('TwitterAgent initialized successfully with valid cookies.');
        return this.scraper;
      } else {
        // console.error('TwitterAgent initialization failed: Invalid cookies or not logged in.');
        logger.error('TwitterAgent initialization failed: Invalid cookies or not logged in.');
        throw new Error('Invalid cookies or not logged in.');
      }

    } catch (error) {
      // console.error('Error initializing TwitterAgent scraper:', error);
      logger.error('Error initializing TwitterAgent scraper:', error);
      throw error;
    }
  }

  /**
   * Ensures the scraper is initialized before performing an action.
   * @private
   * @returns {Promise<Scraper>}
   */
  async _getScraper() {
    if (!this.scraper) {
      await this.init();
    }
    return this.scraper;
  }

  /**
   * Likes a tweet.
   * @param {string} tweetId - The ID of the tweet to like.
   * @returns {Promise<any>}
   */
  async like(tweetId) {
    try {
      if (!tweetId) throw new Error("Tweet ID is required for liking.");
      const scraper = await this._getScraper();
      const result = await scraper.likeTweet(tweetId);
      logger.info(`Tweet ${tweetId} liked successfully.`);
      // console.log(`Tweet ${tweetId} liked successfully.`);
      return result;
    } catch (error) {
      // console.error(`Unexpected error liking tweet ${tweetId}:`, error);
      logger.error(`Unexpected error liking tweet ${tweetId}:`, error);
      throw error;
    }
  }

  /**
   * Posts a tweet.
   * @param {string} tweet - The text of the tweet.
   * @param {string[]} [media=[]] - An array of paths to media files.
   * @returns {Promise<any>}
   */
  async post(tweet, media = []) {
    try {
      if (!tweet || typeof tweet !== 'string') throw new Error("Tweet text is required and must be a string.");
      const scraper = await this._getScraper();
      const result = await scraper.sendTweet(tweet, { media });
      // console.log('Tweet posted successfully.');
      logger.info('Tweet posted successfully');
      return result;
    } catch (error) {
      // console.error('Unexpected error posting tweet:', error);
      logger.error('Unexpected error posting tweet:', error);
      throw error;
    }
  }

  /**
   * Quotes a tweet.
   * @param {string} tweet - The text of the quote tweet.
   * @param {string} quoteTweetId - The ID of the tweet to quote.
   * @returns {Promise<any>}
   */
  async quote(tweet, quoteTweetId) {
    try {
      if (!tweet || typeof tweet !== 'string') throw new Error("Tweet text is required and must be a string.");
      if (!quoteTweetId) throw new Error("Quote Tweet ID is required.");
      const scraper = await this._getScraper();
      const result = await scraper.sendTweet(tweet, { quoteTweetId });
      // console.log(`Tweet quoted successfully: ${quoteTweetId}`);
      logger.info(`Tweet quoted successfully: ${quoteTweetId}`);
      return result;
    } catch (error) {
      // console.error(`Unexpected error quoting tweet ${quoteTweetId}:`, error);
      logger.error(`Unexpected error quoting tweet ${quoteTweetId}:`, error);
      throw error;
    }
  }

  /**
   * Replies to a tweet.
   * @param {string} tweet - The text of the reply.
   * @param {string} replyToTweetId - The ID of the tweet to reply to.
   * @returns {Promise<any>}
   */
  async reply(tweet, replyToTweetId) {
    try {
      if (!tweet || typeof tweet !== 'string') throw new Error("Reply text is required and must be a string.");
      if (!replyToTweetId) throw new Error("Reply To Tweet ID is required.");
      const scraper = await this._getScraper();
      const result = await scraper.sendTweet(tweet, { replyToTweetId });
      // console.log(`Replied to tweet successfully: ${replyToTweetId}`);
      logger.info(`Replied to tweet successfully: ${replyToTweetId}`);
      return result;
    } catch (error) {
      // console.error(`Unexpected error replying to tweet ${replyToTweetId}:`, error);
      logger.error(`Unexpected error replying to tweet ${replyToTweetId}:`, error);
      throw error;
    }
  }

  /**
   * Searches for tweets.
   * @param {string} query - The search query.
   * @returns {Promise<any[]>}
   */
  async search(query) {
    try {
      if (!query || typeof query !== 'string') throw new Error("Search query is required and must be a string.");
      const scraper = await this._getScraper();
      const results = await scraper.searchTweets(query);
      // console.log(`Search for "${query}" completed successfully.`);
      logger.info(`Search for "${query}" completed successfully.`);
      return results;
    } catch (error) {
      // console.error(`Unexpected error searching for "${query}":`, error);
      logger.error(`Unexpected error searching for "${query}":`, error);
      throw error;
    }
  }

  /**
   * Retweets a tweet.
   * @param {string} tweetId - The ID of the tweet to retweet.
   * @returns {Promise<any>}
   */
  async retweet(tweetId) {
    try {
      if (!tweetId) throw new Error("Tweet ID is required for retweeting.");
      const scraper = await this._getScraper();
      const result = await scraper.retweet(tweetId);
      // console.log(`Tweet ${tweetId} retweeted successfully.`);
      logger.info(`Tweet ${tweetId} retweeted successfully.`);
      return result;
    } catch (error) {
      // console.error(`Unexpected error retweeting tweet ${tweetId}:`, error);
      logger.error(`Unexpected error retweeting tweet ${tweetId}:`, error);
      throw error;
    }
  }

  /**
   * Follows a user.
   * @param {string} username - The username of the user to follow.
   * @returns {Promise<any>}
   */
  async follow(username) {
    try {
      if (!username || typeof username !== 'string') throw new Error("Username is required for following.");
      const scraper = await this._getScraper();
      const result = await scraper.followUser(username);
      // console.log(`Successfully followed ${username}.`);
      logger.info(`Successfully followed ${username}.`);
      return result;
    } catch (error) {
      // console.error(`Unexpected error following ${username}:`, error);
      logger.error(`Unexpected error following ${username}:`, error);
      throw error;
    }
  }

  /**
   * Gets the home timeline.
   * @param {number} [count=20] - The number of tweets to retrieve.
   * @returns {Promise<any[]>}
   */
  async getHomeTimeline(count = 20) {
    try {
      const scraper = await this._getScraper();
      const timeline = await scraper.fetchHomeTimeline(count);
      // console.log('Home timeline retrieved successfully.');
      logger.info('Home timeline retrieved successfully.');
      return timeline;
    } catch (error) {
      // console.error('Unexpected error getting home timeline:', error);
      logger.error('Unexpected error getting home timeline:', error);
      throw error;
    }
  }

  /**
   * Gets the current trends.
   * @returns {Promise<any[]>}
   */
  async getTrends() {
    try {
      const scraper = await this._getScraper();
      const trends = await scraper.getTrends();
      // console.log('Trends retrieved successfully.');
      logger.info('Trends retrieved successfully.');
      return trends;
    } catch (error) {
      // console.error('Unexpected error getting trends:', error);
      logger.error('Unexpected error getting trends:', error);
      throw error;
    }
  }
}