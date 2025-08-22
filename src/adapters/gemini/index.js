import OpenAi from "openai";
import { createGoogleGenerativeAI } from '@ai-sdk/google';
// import { config } from '../../config/config.js';
import dotenv from "dotenv";
dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const google = createGoogleGenerativeAI({
    apiKey: GEMINI_API_KEY,
});


export const model = google('gemini-2.0-flash-lite');



export const groundedModel = google('gemini-2.0-flash-lite', {
    useSearchGrounding: true,
});


export const geminiClient = new OpenAi({
    apiKey: GEMINI_API_KEY,
    baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
});
