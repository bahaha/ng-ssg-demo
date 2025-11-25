#!/usr/bin/env node

import { readFileSync, readdirSync, existsSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');
const cdnPath = join(projectRoot, 'demo/cdn');

console.log('\n🔍 Validating Demo CDN\n');
console.log('='.repeat(60));

if (!existsSync(cdnPath)) {
  console.error('\n❌ Error: demo/cdn/ not found. Run demo:deploy first!');
  process.exit(1);
}

// Check for expected pages
const expectedPages = ['pokemon-by-id/123/index.html', 'pokemon-by-id/124/index.html'];

let allPassed = true;

console.log('\n📄 Checking HTML Pages:\n');

for (const page of expectedPages) {
  const filePath = join(cdnPath, page);
  const exists = existsSync(filePath);

  if (exists) {
    const content = readFileSync(filePath, 'utf-8');

    // Extract Pokemon info from HTML
    let pokemonInfo = 'N/A';
    if (page.includes('pokemon-by-id/123')) {
      const match = content.match(/Name: (\w+)/);
      pokemonInfo = match ? match[1] : 'Not found';
    } else if (page.includes('pokemon-by-id/124')) {
      const match = content.match(/Name: (\w+)/);
      pokemonInfo = match ? match[1] : 'Not found';
    }

    // Check for chunk references
    const chunkMatches = content.match(/chunk-\w+\.js/g) || [];
    const uniqueChunks = [...new Set(chunkMatches)];

    console.log(`✅ ${page}`);
    console.log(`   Data: ${pokemonInfo}`);
    console.log(`   Chunks: ${uniqueChunks.join(', ')}`);
  } else {
    console.log(`❌ ${page} - NOT FOUND`);
    allPassed = false;
  }
  console.log();
}

// Check for JS bundles
console.log('📦 JavaScript Bundles:\n');
const jsFiles = readdirSync(cdnPath)
  .filter((f) => f.endsWith('.js') && !f.endsWith('.map'))
  .sort();

console.log(`   Total bundles: ${jsFiles.length}`);
jsFiles.forEach((f) => console.log(`   - ${f}`));

// Check if multiple chunk versions exist (from incremental builds)
const chunkFiles = jsFiles.filter((f) => f.startsWith('chunk-'));
const uniqueHashes = new Set(chunkFiles.map((f) => f.split('-')[1].split('.')[0]));

console.log(`\n   Unique chunk hashes: ${uniqueHashes.size}`);
if (uniqueHashes.size > chunkFiles.length / 2) {
  console.log('   ℹ️  Multiple chunk versions detected (incremental builds)');
}

// Summary
console.log('\n' + '='.repeat(60));
if (allPassed) {
  console.log('\n✅ Validation PASSED - All pages are accessible!\n');
  console.log('🌐 Test the CDN:');
  console.log('   npm run demo:serve');
  console.log('   Then visit:');
  console.log('   - http://localhost:8080/');
  console.log('   - http://localhost:8080/pokemon-by-id/123/');
  console.log('   - http://localhost:8080/pokemon-by-id/124/');
} else {
  console.log('\n❌ Validation FAILED - Some pages are missing!\n');
  process.exit(1);
}

console.log('\n' + '='.repeat(60) + '\n');
