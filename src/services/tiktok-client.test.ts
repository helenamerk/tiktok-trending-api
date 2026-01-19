import { describe, it, expect, beforeEach, vi, type Mock } from 'vitest';
import axios from 'axios';
import { TikTokClient } from './tiktok-client.js';

vi.mock('playwright', () => {
  const mockPage = {
    on: vi.fn(),
    goto: vi.fn().mockResolvedValue(undefined),
    waitForTimeout: vi.fn().mockResolvedValue(undefined),
  };

  const mockContext = {
    newPage: vi.fn().mockResolvedValue(mockPage),
    cookies: vi.fn().mockResolvedValue([
      { name: 'ttwid', value: 'test-ttwid' },
      { name: 'msToken', value: 'test-token' },
    ]),
  };

  const mockBrowser = {
    newContext: vi.fn().mockResolvedValue(mockContext),
    close: vi.fn().mockResolvedValue(undefined),
  };

  return {
    chromium: {
      launch: vi.fn().mockResolvedValue(mockBrowser),
    },
  };
});

vi.mock('axios');

vi.mock('../lib/logger.js', () => ({
  Logger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    debug: vi.fn(),
  },
}));

describe('TikTokClient', () => {
  let mockAxiosInstance: { get: Mock };

  beforeEach(() => {
    vi.clearAllMocks();

    mockAxiosInstance = {
      get: vi.fn(),
    };

    (axios.create as Mock).mockReturnValue(mockAxiosInstance);
  });

  describe('init', () => {
    it('should initialize session from browser', async () => {
      const client = new TikTokClient();

      await client.init();

      expect(client.isSessionValid()).toBe(true);
      expect(client.getSessionTTL()).toBeGreaterThan(0);
    });

    it('should not reinitialize if session is valid', async () => {
      const { chromium } = await import('playwright');
      const client = new TikTokClient();

      await client.init();
      await client.init();

      expect(chromium.launch).toHaveBeenCalledTimes(1);
    });

    it('should handle concurrent init calls', async () => {
      const { chromium } = await import('playwright');
      const client = new TikTokClient();

      await Promise.all([client.init(), client.init(), client.init()]);

      expect(chromium.launch).toHaveBeenCalledTimes(1);
    });
  });

  describe('searchKeywords', () => {
    it('should return keyword results', async () => {
      const mockResults = {
        data: {
          code: 0,
          msg: 'OK',
          data: {
            keyword_list: [
              { keyword: 'test', post: 100, post_change: 50 },
              { keyword: 'test2', post: 80, post_change: 30 },
            ],
          },
        },
      };

      mockAxiosInstance.get.mockResolvedValue(mockResults);

      const client = new TikTokClient();
      await client.init();

      const results = await client.searchKeywords({ keyword: 'test' });

      expect(results).toHaveLength(2);
      expect(results[0]?.keyword).toBe('test');
    });

    it('should use default params', async () => {
      mockAxiosInstance.get.mockResolvedValue({
        data: { code: 0, msg: 'OK', data: { keyword_list: [] } },
      });

      const client = new TikTokClient();
      await client.init();

      await client.searchKeywords();

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(
        '/script/keyword/list',
        expect.objectContaining({
          params: expect.objectContaining({
            page: 1,
            limit: 20,
            period: 7,
            country_code: 'US',
            order_by: 'post',
            order_type: 'desc',
          }),
        })
      );
    });

    it('should throw on API error', async () => {
      mockAxiosInstance.get.mockResolvedValue({
        data: { code: 40101, msg: 'no permission', data: null },
      });

      const client = new TikTokClient();
      await client.init();

      await expect(client.searchKeywords()).rejects.toThrow('API Error: no permission');
    });

    it('should auto-init if not initialized', async () => {
      mockAxiosInstance.get.mockResolvedValue({
        data: { code: 0, msg: 'OK', data: { keyword_list: [] } },
      });

      const client = new TikTokClient();
      const results = await client.searchKeywords({ keyword: 'test' });

      expect(client.isSessionValid()).toBe(true);
      expect(results).toEqual([]);
    });
  });

  describe('searchByKeyword', () => {
    it('should search with keyword param', async () => {
      mockAxiosInstance.get.mockResolvedValue({
        data: { code: 0, msg: 'OK', data: { keyword_list: [] } },
      });

      const client = new TikTokClient();
      await client.init();

      await client.searchByKeyword('solar power', 'GB');

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(
        '/script/keyword/list',
        expect.objectContaining({
          params: expect.objectContaining({
            keyword: 'solar power',
            country_code: 'GB',
          }),
        })
      );
    });
  });

  describe('getTrendingKeywords', () => {
    it('should get trending with custom limit', async () => {
      mockAxiosInstance.get.mockResolvedValue({
        data: { code: 0, msg: 'OK', data: { keyword_list: [] } },
      });

      const client = new TikTokClient();
      await client.init();

      await client.getTrendingKeywords('CA', 50);

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(
        '/script/keyword/list',
        expect.objectContaining({
          params: expect.objectContaining({
            country_code: 'CA',
            limit: 50,
          }),
        })
      );
    });
  });

  describe('session management', () => {
    it('should report session validity', async () => {
      const client = new TikTokClient();

      expect(client.isSessionValid()).toBe(false);

      await client.init();

      expect(client.isSessionValid()).toBe(true);
    });

    it('should report session TTL', async () => {
      const client = new TikTokClient();

      expect(client.getSessionTTL()).toBe(0);

      await client.init();

      const ttl = client.getSessionTTL();
      expect(ttl).toBeGreaterThan(29 * 60 * 1000); // > 29 minutes
      expect(ttl).toBeLessThanOrEqual(30 * 60 * 1000); // <= 30 minutes
    });

    it('should refresh session', async () => {
      const { chromium } = await import('playwright');
      const client = new TikTokClient();

      await client.init();
      await client.refreshSession();

      expect(chromium.launch).toHaveBeenCalledTimes(2);
    });

    it('should close and invalidate session', async () => {
      const client = new TikTokClient();

      await client.init();
      expect(client.isSessionValid()).toBe(true);

      await client.close();
      expect(client.isSessionValid()).toBe(false);
    });
  });

  describe('error handling', () => {
    it('should handle empty keyword_list', async () => {
      mockAxiosInstance.get.mockResolvedValue({
        data: { code: 0, msg: 'OK', data: {} },
      });

      const client = new TikTokClient();
      await client.init();

      const results = await client.searchKeywords();

      expect(results).toEqual([]);
    });
  });
});
