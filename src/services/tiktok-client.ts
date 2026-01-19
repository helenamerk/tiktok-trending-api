import { chromium, type Browser } from 'playwright';
import axios, { type AxiosInstance } from 'axios';
import { Logger } from '../lib/logger.js';

interface TikTokSession {
  headers: Record<string, string>;
  cookies: string;
  expiresAt: number;
}

interface KeywordResult {
  readonly keyword: string;
  readonly post: number;
  readonly post_change: number;
  readonly impression: number;
  readonly ctr: number;
  readonly cvr: number;
  readonly cpa: number;
  readonly cost: number;
  readonly like: number;
  readonly comment: number;
  readonly share: number;
  readonly play_six_rate: number;
  readonly video_list: readonly string[];
}

interface KeywordListResponse {
  readonly keyword_list: readonly KeywordResult[];
}

interface KeywordSearchParams {
  readonly keyword?: string;
  readonly country_code?: string;
  readonly period?: number;
  readonly page?: number;
  readonly limit?: number;
  readonly order_by?: 'post' | 'popular';
  readonly order_type?: 'asc' | 'desc';
}

interface ApiResponse<T> {
  readonly code: number;
  readonly msg: string;
  readonly data: T;
}

const SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes

export class TikTokClient {
  private session: TikTokSession | null = null;
  private browser: Browser | null = null;
  private readonly baseURL = 'https://ads.tiktok.com/creative_radar_api/v1';
  private client: AxiosInstance;
  private initPromise: Promise<void> | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 15000,
    });
  }

  async init(): Promise<void> {
    if (this.initPromise) {
      return this.initPromise;
    }

    if (this.session && Date.now() < this.session.expiresAt) {
      Logger.debug('Using existing valid session');
      return;
    }

    this.initPromise = this.createSession();

    try {
      await this.initPromise;
    } finally {
      this.initPromise = null;
    }
  }

  private async createSession(): Promise<void> {
    Logger.info('Initializing TikTok session...');

    this.browser = await chromium.launch({ headless: true });
    const context = await this.browser.newContext({
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    });

    const page = await context.newPage();
    let capturedHeaders: Record<string, string> = {};

    page.on('request', request => {
      if (request.url().includes('creative_radar_api') && Object.keys(capturedHeaders).length === 0) {
        capturedHeaders = { ...request.headers() };
      }
    });

    await page.goto('https://ads.tiktok.com/business/creativecenter/inspiration/popular/hashtag/pc/en', {
      waitUntil: 'load',
      timeout: 60000,
    });

    await page.waitForTimeout(8000);

    const cookies = await context.cookies();
    const cookieString = cookies.map(c => `${c.name}=${c.value}`).join('; ');

    await this.browser.close();
    this.browser = null;

    this.session = {
      headers: capturedHeaders,
      cookies: cookieString,
      expiresAt: Date.now() + SESSION_TTL_MS,
    };

    Logger.info('Session initialized successfully');
  }

  private async ensureSession(): Promise<TikTokSession> {
    if (!this.session || Date.now() >= this.session.expiresAt) {
      await this.init();
    }

    if (!this.session) {
      throw new Error('Failed to initialize session');
    }

    return this.session;
  }

  async searchKeywords(params: KeywordSearchParams = {}): Promise<readonly KeywordResult[]> {
    const session = await this.ensureSession();

    const mergedParams = {
      page: 1,
      limit: 20,
      period: 7,
      country_code: 'US',
      order_by: 'post',
      order_type: 'desc',
      ...params,
    };

    const response = await this.client.get<ApiResponse<KeywordListResponse>>('/script/keyword/list', {
      headers: {
        ...session.headers,
        Cookie: session.cookies,
      },
      params: mergedParams,
    });

    if (response.data.code !== 0) {
      throw new Error(`API Error: ${response.data.msg} (code: ${response.data.code})`);
    }

    return response.data.data.keyword_list ?? [];
  }

  async getTrendingKeywords(countryCode: string = 'US', limit: number = 20): Promise<readonly KeywordResult[]> {
    return this.searchKeywords({
      country_code: countryCode,
      limit,
      order_by: 'post',
      order_type: 'desc',
    });
  }

  async searchByKeyword(keyword: string, countryCode: string = 'US'): Promise<readonly KeywordResult[]> {
    return this.searchKeywords({
      keyword,
      country_code: countryCode,
    });
  }

  isSessionValid(): boolean {
    return this.session !== null && Date.now() < this.session.expiresAt;
  }

  getSessionTTL(): number {
    if (!this.session) return 0;
    return Math.max(0, this.session.expiresAt - Date.now());
  }

  async refreshSession(): Promise<void> {
    this.session = null;
    await this.init();
  }

  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
    this.session = null;
  }
}

export type { KeywordResult, KeywordSearchParams };
