import 'dotenv/config';
import logger from './utils/logger.js';
import { startJobRunner } from './scheduler/index.js';
import { startApiServer } from './api/server.js';

logger.info('Starting The Blueprint...');

// Start the background job runner
startJobRunner(30000);

// Start the API server
startApiServer();








// import 'dotenv/config';                                                                                               
// import fs from 'fs/promises';                                                                                         
// import { generateCookies, TwitterAgent } from './services/twitter/twitter.js';                                        
// import logger from './utils/logger.js';                                                                               
                                                                                                                         
// async function testTwitterIntegration() {                                                                             
//   const { TWITTER_USERNAME, TWITTER_PASSWORD, PROXY_URL } = process.env;                                              
                                                                                                                         
//   if (!TWITTER_USERNAME || !TWITTER_PASSWORD) {                                                                       
//     logger.error('Twitter username and password are required. Please set them in your .env file.');                   
//     return;                                                                                                           
//   }                                                                                                                   
                                                                                                                         
//   try {                                                                                                               
//     // // Generate cookies, with an optional proxy                                                                    
//     // logger.info('Generating Twitter cookies...');                                                                  
//     // const cookie = await generateCookies(TWITTER_USERNAME, TWITTER_PASSWORD, "08162506074");                       
//     // logger.info(cookie);                                                                                           
//     // logger.info('Cookies generated successfully.');                                                                
                                                                                                                         
//     // // Store cookies in a file                                                                                     
//     // await fs.writeFile('per_twitter_cookies.json', JSON.stringify(cookieString, null, 2), 'utf8');                 
//     // logger.info('Cookies saved to twitter_cookies.jsmn.');                                                         
                                                                                                                         
//     // const cookieString = await fs.readFile('ks.json', 'utf8');                                                     
//     const cookieString = JSON.parse(await fs.readFile('kepu.json', 'utf8'));                                          
//     logger.info('Using cookies from kepu.json:', cookieString);                                                       
                                                                                                                         
                                                                                                                         
//     // Initialize TwitterAgent with the cookies and optional proxy                                                    
//     const agent = new TwitterAgent(cookieString, PROXY_URL);                                                          
//     // await agent.init();                                                                                            
                                                                                                                         
//     logger.info('TwitterAgent initialized successfully.');                                                            
//     // Test by fetching the home timeline                                                                             
//     logger.info('Fetching trends...');                                                                                
//     const trends = await agent.getTrends(5); // Fetching 5 tweets                                                     
//     logger.info('Home trends fetched successfully:', trends);                                                         
                                                                                                                         
//   } catch (error) {                                                                                                   
//     logger.error('An error occurred during Twitter integration test:', error);                                        
//   }                                                                                                                   
// }                                                                                                                     
                                                                                                                         
// testTwitterIntegration();                                                                                             
                                                                                                                         
                                                                                                                         
// // // import { Scraper  } from 'twitter-agent';                                                                       
// // // import { Scraper } from '@the-convocation/twitter-scraper';                                                     
// // import { Scraper  } from 'ks-twitter-agent';                                                                       
// // import * as fs from 'fs';                                                                                          
// // import * as tough from 'tough-cookie';                                                                             
                                                                                                                         
                                                                                                                         
                                                                                                                         
// // async function main() {                                                                                            
// //   let scraper = new Scraper();                                                                                     
                                                                                                                         
// //   // Load cookies from file                                                                                        
// //   const cookieData = JSON.parse(fs.readFileSync('kepu.json', 'utf-8'));                                            
                                                                                                                         
// //   const puppeteerCookies = cookieData.reduce((acc, current) => {                                                   
// //     try {                                                                                                          
// //       const cookie = tough.Cookie.fromJSON(current);                                                               
// //       if (!cookie) throw new Error('Invalid cookie format');                                                       
                                                                                                                         
// //       // Force domain to x.com (Twitter)                                                                           
// //       cookie.domain = '.x.com';                                                                                    
                                                                                                                         
// //       const cookieStr = `${cookie.key}=${cookie.value}; Domain=${cookie.domain}; Path=${cookie.path || '/'};       
// ${cookie.secure ? 'Secure;' : ''} ${cookie.httpOnly ? 'HttpOnly;' : ''} SameSite=${cookie.sameSite}`;                   
// //       acc.push(cookieStr);                                                                                         
// //     } catch (e) {                                                                                                  
// //       logger.warn('Skipping invalid cookie:', current);                                                            
// //     }                                                                                                              
// //     return acc;                                                                                                    
//   // }, []);                                                                                                          
                                                                                                                         
//   // logger.info('Parsed cookies for Puppeteer:', puppeteerCookies);                                                  
                                                                                                                         
// //   // Set cookies on the first scraper                                                                              
// //   await scraper.setCookies(puppeteerCookies);                                                                      
                                                                                                                         
                                                                                                                         
// //   // Now "scraper" has kapScraper's methods                                                                       
// //   const isLoggedIn = await scraper.isLoggedIn();                                                                  
// //   logger.info("Is logged in: ${isLoggedIn}");                                                                      
// //   // const me = await scraper.me(); // some versions might not have this                                           
// //   // logger.info('Me:', me);                                                                                       
                                                                                                                         
// //   let t  = await scraper.getTrends('ks in the building');                                                          
// //   logger.info('me:', t);                                                                                           
                                                                                                                         
// //   // Example: Fetch home timeline                                                                                  
// //   // const homeTimeline = await scraper.fetchHomeTimeline(5); // Fetch 5 tweets                                    
// //   // logger.info('Home timeline:', homeTimeline);                                                                  
                                                                                                                         
// //   // Example: Send a tweet                                                                                         
// //   try {                                                                                                            
// //     const tweetResponse = await scraper.sendTweet("belated hurray!");                                              
// //     logger.info('Tweet sent successfully:', tweetResponse);                                                        
// //   } catch (error) {                                                                                                
// //     logger.error('Error sending tweet:', error);                                                                   
// //   }                                                                                                                
                                                                                                                         
// //   // logger.info(`Is logged in: ${isLoggedIn}`);                                                                   
// //   //log scraper                                                                                                    
// //   // logger.info('Scraper:', scraper);                                                                             
// // }                                                                                                                  
                                                                                                                         
// // main().catch(logger.error);  