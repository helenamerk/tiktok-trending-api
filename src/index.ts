import dotenv from 'dotenv';

dotenv.config();

export { TikTokClient } from './services/tiktok-client.js';
export type { KeywordResult, KeywordSearchParams } from './services/tiktok-client.js';
export { Logger } from './lib/logger.js';
export * from './types/index.js';
