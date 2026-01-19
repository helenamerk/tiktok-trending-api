import { TikTokClient } from './index.js';

const KEYWORD = process.argv[2] ?? 'solar power';

async function main(): Promise<void> {
  const client = new TikTokClient();

  console.log('Initializing session (this takes a few seconds on first run)...\n');
  await client.init();

  console.log(`Searching for "${KEYWORD}"...\n`);
  const results = await client.searchByKeyword(KEYWORD);

  if (results.length === 0) {
    console.log('No results found.');
    return;
  }

  console.log(`Found ${results.length} trending keywords:\n`);

  console.table(results.map(k => ({
    Keyword: k.keyword,
    Posts: k.post,
    'Change %': `${k.post_change > 0 ? '+' : ''}${k.post_change.toFixed(1)}%`,
    Impressions: k.impression.toLocaleString(),
    CTR: `${k.ctr}%`,
    CVR: `${k.cvr}%`,
    CPA: `$${k.cpa}`,
  })));

  // Demo: subsequent calls are fast since session is cached
  console.log('\n--- Demo: Fast subsequent calls ---');
  console.log(`Session valid: ${client.isSessionValid()}`);
  console.log(`Session TTL: ${Math.round(client.getSessionTTL() / 1000 / 60)} minutes\n`);

  console.time('Second search');
  const results2 = await client.searchByKeyword('fitness');
  console.timeEnd('Second search');
  console.log(`Found ${results2.length} results for "fitness"`);

  await client.close();
}

main().catch(console.error);
