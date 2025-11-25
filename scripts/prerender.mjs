#!/usr/bin/env node

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

// Parse command line arguments
// Supports: npm run prerender -- --id=132
// Or: npm run prerender -- 132
const args = process.argv.slice(2);
let pokemonId = null;

for (const arg of args) {
  if (arg.startsWith('--id=')) {
    pokemonId = arg.split('=')[1];
  } else if (arg.match(/^\d+$/)) {
    pokemonId = arg;
  }
}

if (!pokemonId) {
  console.error('❌ Error: Pokemon ID is required');
  console.error('Usage: npm run prerender -- --id=132');
  console.error('   Or: npm run prerender -- 132');
  process.exit(1);
}

console.log(`\n🚀 Starting prerender for Pokemon ID: ${pokemonId}\n`);

// Set environment variable and run build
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
  if (code === 0) {
    console.log(`\n✅ Successfully prerendered Pokemon ID: ${pokemonId}`);
    console.log(`📄 Check: dist/ng-ssr/browser/pokemon-by-id/${pokemonId}/index.html`);
  } else {
    console.error(`\n❌ Build failed with code ${code}`);
    process.exit(code);
  }
});

buildProcess.on('error', (err) => {
  console.error('❌ Failed to start build process:', err);
  process.exit(1);
});
