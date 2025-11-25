#!/usr/bin/env node

import { spawn, execSync } from 'child_process';
import { readFileSync, readdirSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

// Parse command line arguments
const args = process.argv.slice(2);
let pokemonId = null;
let skipCheck = false;

for (const arg of args) {
  if (arg.startsWith('--id=')) {
    pokemonId = arg.split('=')[1];
  } else if (arg.match(/^\d+$/)) {
    pokemonId = arg;
  } else if (arg === '--skip-check') {
    skipCheck = true;
  }
}

if (!pokemonId) {
  console.error('❌ Error: Pokemon ID is required');
  console.error('Usage: npm run prerender:safe -- --id=132');
  process.exit(1);
}

console.log(`\n🔍 Incremental Prerender Safety Check\n`);
console.log('=' .repeat(60));

// Step 1: Check if dist exists
if (!existsSync(join(projectRoot, 'dist/ng-ssr/browser'))) {
  console.log('⚠️  No existing build found');
  console.log('   Running full build first...\n');
  skipCheck = true;
}

// Step 2: Store existing bundle names
let existingBundles = [];
if (!skipCheck) {
  console.log('📦 Capturing existing bundle hashes...');
  const browserPath = join(projectRoot, 'dist/ng-ssr/browser');
  existingBundles = readdirSync(browserPath)
    .filter(f => f.endsWith('.js') && f.startsWith('chunk-'))
    .sort();
  console.log(`   Found ${existingBundles.length} bundle(s)`);
  existingBundles.forEach(b => console.log(`   - ${b}`));
}

// Step 3: Run prerender
console.log(`\n🚀 Prerendering Pokemon ID: ${pokemonId}...\n`);
console.log('=' .repeat(60) + '\n');

const env = {
  ...process.env,
  POKEMON_ID: pokemonId
};

const buildProcess = spawn('npm', ['run', 'build'], {
  cwd: projectRoot,
  env,
  stdio: 'inherit',
  shell: true
});

buildProcess.on('close', (code) => {
  if (code !== 0) {
    console.error(`\n❌ Build failed with code ${code}`);
    process.exit(code);
  }

  console.log('\n' + '=' .repeat(60));

  // Step 4: Compare bundles
  if (!skipCheck && existingBundles.length > 0) {
    console.log('\n🔍 Checking bundle consistency...');
    const browserPath = join(projectRoot, 'dist/ng-ssr/browser');
    const newBundles = readdirSync(browserPath)
      .filter(f => f.endsWith('.js') && f.startsWith('chunk-'))
      .sort();

    const bundlesMatch = JSON.stringify(existingBundles) === JSON.stringify(newBundles);

    if (bundlesMatch) {
      console.log('✅ Bundle hashes MATCH - Safe for incremental upload!');
      console.log('\n📤 Upload ONLY these files:');
      console.log(`   - pokemon-by-id/${pokemonId}/index.html`);
    } else {
      console.log('⚠️  Bundle hashes CHANGED - Full deployment needed!');
      console.log('\n   Old bundles:', existingBundles.length);
      console.log('   New bundles:', newBundles.length);
      console.log('\n📤 Upload ALL files:');
      console.log('   - All HTML files');
      console.log('   - All JS/CSS bundles');
    }
  } else {
    console.log('\n📤 Upload ALL files (first build or forced):');
    console.log('   - All HTML files');
    console.log('   - All JS/CSS bundles');
  }

  console.log('\n✅ Prerender complete!');
  console.log(`📄 Generated: dist/ng-ssr/browser/pokemon-by-id/${pokemonId}/index.html`);
  console.log('=' .repeat(60) + '\n');
});

buildProcess.on('error', (err) => {
  console.error('❌ Failed to start build process:', err);
  process.exit(1);
});
