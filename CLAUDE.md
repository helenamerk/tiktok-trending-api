# tiktok-trending-api

TikTok Creative Radar API client for fetching trending keywords and search suggestions.

## Tech Stack

- **Runtime**: Node.js 22.16.0
- **Language**: TypeScript 5.7
- **HTTP Client**: Axios
- **Browser Automation**: Playwright (for authentication)
- **Testing**: Vitest
- **Package Manager**: npm

## Commands

```bash
npm run dev           # Run the main script with tsx
npm test              # Run tests
npm run test:coverage # Run tests with coverage report
npm run build         # Build for production
npm run typecheck     # Run TypeScript type checker
```

## Usage

1. Run the script: `npm run dev`
2. On first run, a browser window opens for TikTok Ads login
3. Log in manually; cookies are saved automatically
4. Subsequent runs use saved cookies

## Code Conventions

### TypeScript
- Strict mode enabled (`strict: true` in tsconfig)
- No `any` type - use `unknown` and type guards
- Prefer `interface` over `type` for object shapes
- Use `readonly` for immutable properties

### Imports
- Use named exports, not default exports
- Group imports: external -> internal -> relative
- Include `.js` extension for ES module compatibility

### Naming
- `PascalCase` for types, interfaces, classes
- `camelCase` for variables, functions, methods
- `SCREAMING_SNAKE_CASE` for constants
- `kebab-case` for file names

### Async
- Always use `async/await` over `.then()` chains
- Handle errors with try/catch, not `.catch()`
- Use `Promise.all()` for parallel operations

## Do Not

- Never use `any` - use `unknown` and narrow
- Never use `@ts-ignore` - fix the types
- Never commit `console.log` - use Logger utility
- Never use `var` - use `const` or `let`
- Never mutate function parameters

## Testing

- Vitest for unit tests
- Test files: `*.test.ts` colocated with source
- Coverage threshold: 80%
- Run: `npm test` or `npm run test:coverage`

## Project Structure

```
src/
├── lib/
│   └── logger.ts              # Logging utility
├── services/
│   └── tiktok-client.ts       # Main TikTok API client
├── types/
│   └── index.ts               # Shared TypeScript types
├── index.ts                   # Library exports
└── search.ts                  # CLI search script
```

## Library Usage

```typescript
import { TikTokClient } from 'tiktok-trending-api';

const client = new TikTokClient();

// Initialize session (slow, ~10s - browser required)
await client.init();

// Fast API calls (~1s each)
const results = await client.searchByKeyword('solar power');
const trending = await client.getTrendingKeywords('US', 50);

// Session management
client.isSessionValid();  // Check if session is active
client.getSessionTTL();   // Time remaining in ms

// Cleanup
await client.close();
```
