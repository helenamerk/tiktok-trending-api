export interface Cookie {
  readonly name: string;
  readonly value: string;
  readonly domain?: string;
  readonly path?: string;
  readonly secure?: boolean;
  readonly httpOnly?: boolean;
  readonly expires?: number;
}

export interface KeywordListParams {
  readonly page?: number;
  readonly limit?: number;
  readonly period?: number;
  readonly country_code?: string;
  readonly order_by?: string;
  readonly order_type?: string;
  readonly keyword?: string;
}

export interface KeywordSuggestionParams {
  readonly keyword: string;
  readonly country_code?: string;
}

export interface ApiResponse<T> {
  readonly code: number;
  readonly msg: string;
  readonly data: T;
}

export interface KeywordMetrics {
  readonly rank: number;
  readonly keyword: string;
  readonly popularity: number;
  readonly popularity_change: number;
  readonly ctr: number;
  readonly cvr: number;
  readonly cpa: number;
  readonly cost: number;
  readonly impressions: number;
  readonly view_rate_6s: number;
  readonly likes: number;
  readonly shares: number;
  readonly comments: number;
}

export interface KeywordListResponse {
  readonly list: readonly KeywordMetrics[];
  readonly pagination: {
    readonly page: number;
    readonly limit: number;
    readonly total: number;
  };
}

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

export interface LogEntry {
  readonly timestamp: string;
  readonly level: LogLevel;
  readonly message: string;
  readonly data?: unknown;
}
