# tiktok-trending-api

An **unofficial** Node.js client for the TikTok Creative Center API. Fetch trending keywords, search for keyword performance metrics, and get keyword suggestions.

> **Disclaimer:** This is not affiliated with, maintained, authorized, or endorsed by TikTok or ByteDance. Use at your own risk.

<img width="753" height="530" alt="Screenshot 2026-01-19 at 9 07 55 AM" src="https://github.com/user-attachments/assets/b2ce21b7-33aa-4f76-8f0c-f1019fe91a5f" />


## Features

- Search trending keywords by topic
- Get keyword performance metrics (impressions, CTR, CVR, CPA)
- Fetch top trending keywords by country
- Session caching for fast subsequent requests
- Full TypeScript support

## Installation

```bash
npm install tiktok-trending-api
```

Or clone and build locally:

```bash
git clone <repo-url>
cd tiktok-trending-api
npm install
npm run build
```

### Requirements

- Node.js 22.16.0 or higher
- Playwright (installed automatically)

## Quick Start

```typescript
import { TikTokClient } from 'tiktok-trending-api';

const client = new TikTokClient();

// Initialize session (required, takes ~10 seconds)
await client.init();

// Search for keywords
const results = await client.searchByKeyword('solar power');

console.log(results);
// [
//   { keyword: 'solar lights', post: 96, post_change: 105.6, impression: 155000, ... },
//   { keyword: 'solar power bank', post: 32, post_change: 96.5, impression: 10700, ... },
//   ...
// ]

// Clean up when done
await client.close();
```

## API Reference

### `new TikTokClient()`

Creates a new client instance.

### `client.init(): Promise<void>`

Initializes the session by launching a headless browser to obtain authentication tokens. This is required before making API calls.

- Takes ~10 seconds on first call
- Session is cached for 30 minutes
- Automatically called if you make an API request without initializing

### `client.searchByKeyword(keyword, countryCode?): Promise<KeywordResult[]>`

Search for keywords related to a topic.

```typescript
const results = await client.searchByKeyword('fitness', 'US');
```

**Parameters:**
- `keyword` (string) - Search term
- `countryCode` (string, optional) - Country code, defaults to `'US'`

### `client.getTrendingKeywords(countryCode?, limit?): Promise<KeywordResult[]>`

Get top trending keywords.

```typescript
const trending = await client.getTrendingKeywords('US', 50);
```

**Parameters:**
- `countryCode` (string, optional) - Country code, defaults to `'US'`
- `limit` (number, optional) - Number of results, defaults to `20`

### `client.searchKeywords(params): Promise<KeywordResult[]>`

Advanced search with full parameter control.

```typescript
const results = await client.searchKeywords({
  keyword: 'cooking',
  country_code: 'GB',
  period: 30,           // 7 or 30 days
  page: 1,
  limit: 50,
  order_by: 'post',     // 'post' or 'popular'
  order_type: 'desc',   // 'asc' or 'desc'
});
```

### `client.isSessionValid(): boolean`

Check if the current session is still valid.

### `client.getSessionTTL(): number`

Get remaining session time in milliseconds.

### `client.refreshSession(): Promise<void>`

Force refresh the session.

### `client.close(): Promise<void>`

Close the client and clean up resources.

## Response Format

Each keyword result contains:

```typescript
interface KeywordResult {
  keyword: string;          // The keyword
  post: number;             // Number of posts
  post_change: number;      // % change in posts
  impression: number;       // Total impressions
  ctr: number;              // Click-through rate (%)
  cvr: number;              // Conversion rate (%)
  cpa: number;              // Cost per action ($)
  cost: number;             // Total cost
  like: number;             // Total likes
  comment: number;          // Total comments
  share: number;            // Total shares
  play_six_rate: number;    // 6-second play rate (%)
  video_list: string[];     // Sample video IDs
}
```

## CLI Usage

The package includes a CLI for quick searches:

```bash
# Run directly with npx
npx tsx src/search.ts "solar power"

# Or use npm script
npm run search "solar power"
npm run search "fitness"
npm run search "cooking recipes"
```

## Example Output

```
Searching for "solar power"...

Found 9 trending keywords:

┌─────────┬───────────────────────────────┬───────┬───────────┬─────────────┬─────────┬─────────┬─────────┐
│ (index) │ Keyword                       │ Posts │ Change %  │ Impressions │ CTR     │ CVR     │ CPA     │
├─────────┼───────────────────────────────┼───────┼───────────┼─────────────┼─────────┼─────────┼─────────┤
│ 0       │ 'solar lights'                │ 96    │ '+105.6%' │ '155,000'   │ '2.06%' │ '9.75%' │ '$16.7' │
│ 1       │ 'solar power bank'            │ 32    │ '+96.5%'  │ '10,700'    │ '6%'    │ '5.08%' │ '$23.1' │
│ 2       │ 'protector solar'             │ 29    │ '+100.0%' │ '324,000'   │ '4.33%' │ '4.23%' │ '$16.5' │
│ 3       │ 'solar street lights'         │ 28    │ '+87.5%'  │ '6,580'     │ '5.32%' │ '6.7%'  │ '$10.9' │
│ 4       │ 'solar lamp'                  │ 26    │ '+61.5%'  │ '40,500'    │ '5.59%' │ '4.43%' │ '$17'   │
└─────────┴───────────────────────────────┴───────┴───────────┴─────────────┴─────────┴─────────┴─────────┘
```

## How It Works

The TikTok Creative Center requires browser-based session tokens to access its API. This library:

1. Launches a headless Chromium browser via Playwright
2. Visits the Creative Center to obtain session cookies and headers
3. Caches the session for 30 minutes
4. Makes fast API calls using the cached session

The first `init()` call takes ~10 seconds (browser startup), but subsequent API calls are fast (~1 second each).

## Supported Countries

The API supports these country codes: `US`, `GB`, `CA`, `AU`, `DE`, `FR`, `ES`, `IT`, `BR`, `MX`, `JP`, `KR`, `IN`, `ID`, `TH`, `VN`, `PH`, `MY`, `SG`, `TW`, and more.

## License

MIT

## Contributing

Issues and pull requests are welcome.

## Disclaimer

This project is for educational purposes. The TikTok Creative Center API is not officially documented and may change without notice. This library may break at any time if TikTok changes their API or authentication flow.
