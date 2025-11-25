#!/usr/bin/env node

import { cpSync, rmSync, existsSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

const sourcePath = join(projectRoot, 'dist/ng-ssr/browser');
const cdnPath = join(projectRoot, 'demo/cdn');

// Parse arguments
const args = process.argv.slice(2);
const cleanDeploy = args.includes('--clean');

if (!existsSync(sourcePath)) {
  console.error('❌ Error: dist/ng-ssr/browser not found. Run build first!');
  process.exit(1);
}

console.log('\n📦 Simulating CDN Deployment\n');
console.log('=' .repeat(60));

if (cleanDeploy) {
  console.log('\n🧹 Clean deploy: Removing old CDN files...');
  if (existsSync(cdnPath)) {
    rmSync(cdnPath, { recursive: true, force: true });
  }
}

console.log('\n📤 Syncing files to demo/cdn/...');
console.log(`   Source: ${sourcePath}`);
console.log(`   Target: ${cdnPath}`);
console.log(`   Mode: ${cleanDeploy ? 'CLEAN (delete old)' : 'INCREMENTAL (keep old)'}\n`);

// Copy files (rsync-like behavior)
try {
  cpSync(sourcePath, cdnPath, {
    recursive: true,
    force: true,
    // In a real scenario, this would only copy changed files
  });
  console.log('✅ Deployment complete!\n');
  console.log('📁 CDN Location: demo/cdn/\n');
  console.log('=' .repeat(60) + '\n');
} catch (err) {
  console.error('❌ Deployment failed:', err.message);
  process.exit(1);
}
