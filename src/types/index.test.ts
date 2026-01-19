import { describe, it, expect } from 'vitest';
import { LogLevel } from './index.js';
import type {
  Cookie,
  KeywordListParams,
  KeywordSuggestionParams,
  ApiResponse,
  KeywordMetrics,
  KeywordListResponse,
  LogEntry,
} from './index.js';

describe('Types', () => {
  describe('LogLevel enum', () => {
    it('should have DEBUG level', () => {
      expect(LogLevel.DEBUG).toBe('DEBUG');
    });

    it('should have INFO level', () => {
      expect(LogLevel.INFO).toBe('INFO');
    });

    it('should have WARN level', () => {
      expect(LogLevel.WARN).toBe('WARN');
    });

    it('should have ERROR level', () => {
      expect(LogLevel.ERROR).toBe('ERROR');
    });
  });

  describe('Cookie interface', () => {
    it('should allow minimal cookie', () => {
      const cookie: Cookie = {
        name: 'session',
        value: 'abc123',
      };

      expect(cookie.name).toBe('session');
      expect(cookie.value).toBe('abc123');
    });

    it('should allow full cookie with all optional properties', () => {
      const cookie: Cookie = {
        name: 'full',
        value: 'value',
        domain: '.example.com',
        path: '/',
        secure: true,
        httpOnly: true,
        expires: 1234567890,
      };

      expect(cookie.domain).toBe('.example.com');
      expect(cookie.secure).toBe(true);
    });
  });

  describe('KeywordListParams interface', () => {
    it('should allow empty params object', () => {
      const params: KeywordListParams = {};
      expect(params).toEqual({});
    });

    it('should allow all params', () => {
      const params: KeywordListParams = {
        page: 1,
        limit: 20,
        period: 7,
        country_code: 'US',
        order_by: 'popular',
        order_type: 'desc',
        keyword: 'test',
      };

      expect(params.country_code).toBe('US');
    });
  });

  describe('KeywordSuggestionParams interface', () => {
    it('should require keyword', () => {
      const params: KeywordSuggestionParams = {
        keyword: 'solar',
      };

      expect(params.keyword).toBe('solar');
    });

    it('should allow optional country_code', () => {
      const params: KeywordSuggestionParams = {
        keyword: 'test',
        country_code: 'GB',
      };

      expect(params.country_code).toBe('GB');
    });
  });

  describe('ApiResponse interface', () => {
    it('should type response data correctly', () => {
      const response: ApiResponse<string[]> = {
        code: 0,
        msg: 'success',
        data: ['item1', 'item2'],
      };

      expect(response.code).toBe(0);
      expect(response.data).toHaveLength(2);
    });
  });

  describe('KeywordMetrics interface', () => {
    it('should include all metrics fields', () => {
      const metrics: KeywordMetrics = {
        rank: 1,
        keyword: 'trending',
        popularity: 95,
        popularity_change: 5,
        ctr: 3.5,
        cvr: 2.1,
        cpa: 1.5,
        cost: 100,
        impressions: 10000,
        view_rate_6s: 45.2,
        likes: 5000,
        shares: 200,
        comments: 150,
      };

      expect(metrics.keyword).toBe('trending');
      expect(metrics.popularity).toBe(95);
    });
  });

  describe('KeywordListResponse interface', () => {
    it('should include list and pagination', () => {
      const response: KeywordListResponse = {
        list: [
          {
            rank: 1,
            keyword: 'test',
            popularity: 80,
            popularity_change: 2,
            ctr: 4.0,
            cvr: 1.8,
            cpa: 2.0,
            cost: 50,
            impressions: 5000,
            view_rate_6s: 40.0,
            likes: 2000,
            shares: 100,
            comments: 75,
          },
        ],
        pagination: {
          page: 1,
          limit: 20,
          total: 1,
        },
      };

      expect(response.list).toHaveLength(1);
      expect(response.pagination.total).toBe(1);
    });
  });

  describe('LogEntry interface', () => {
    it('should include all required fields', () => {
      const entry: LogEntry = {
        timestamp: '2024-01-01T00:00:00.000Z',
        level: LogLevel.INFO,
        message: 'Test message',
      };

      expect(entry.level).toBe(LogLevel.INFO);
    });

    it('should allow optional data field', () => {
      const entry: LogEntry = {
        timestamp: '2024-01-01T00:00:00.000Z',
        level: LogLevel.ERROR,
        message: 'Error occurred',
        data: { error: 'details' },
      };

      expect(entry.data).toEqual({ error: 'details' });
    });
  });
});
