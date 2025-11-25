#!/usr/bin/env node

import { spawn } from 'child_process';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

function runCommand(command, args, env = {}) {
  return new Promise((resolve, reject) => {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`🚀 Running: ${command} ${args.join(' ')}`);
    console.log('='.repeat(60) + '\n');

    const proc = spawn(command, args, {
      cwd: projectRoot,
      env: { ...process.env, ...env },
      stdio: 'inherit',
      shell: true,
    });

    proc.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Command failed with code ${code}`));
      }
    });

    proc.on('error', (err) => {
      reject(err);
    });
  });
}

async function runPipeline() {
  console.log('\n' + '█'.repeat(60));
  console.log('█                                                          █');
  console.log('█           DEMO PIPELINE - Incremental Deploy             █');
  console.log('█                                                          █');
  console.log('█'.repeat(60));

  try {
    // Step 1: Initial Build (Version A)
    console.log('\n📦 STEP 1: Initial Build (Version A)');
    await runCommand('npm', ['run', 'build']);

    // Step 2: Deploy to demo CDN (clean)
    console.log('\n📦 STEP 2: Deploy Version A to CDN (Clean)');
    await runCommand('node', ['scripts/demo-deploy.mjs', '--clean']);

    // Step 3: Prerender Pokemon 123
    console.log('\n📦 STEP 3: Prerender Pokemon ID 123');
    await runCommand('npm', ['run', 'prerender', '--', '--id=123']);

    // Step 4: Incremental deploy (keep old chunks)
    console.log('\n📦 STEP 4: Deploy Pokemon 123 (Incremental)');
    await runCommand('node', ['scripts/demo-deploy.mjs']);

    // Step 5: Prerender Pokemon 124
    console.log('\n📦 STEP 5: Prerender Pokemon ID 124');
    await runCommand('npm', ['run', 'prerender', '--', '--id=124']);

    // Step 6: Incremental deploy again
    console.log('\n📦 STEP 6: Deploy Pokemon 124 (Incremental)');
    await runCommand('node', ['scripts/demo-deploy.mjs']);

    // Step 7: Validate
    console.log('\n📦 STEP 7: Validate All Pages');
    await runCommand('node', ['scripts/demo-validate.mjs']);

    // Success!
    console.log('\n' + '█'.repeat(60));
    console.log('█                                                          █');
    console.log('█                  ✅ PIPELINE COMPLETE!                   █');
    console.log('█                                                          █');
    console.log('█'.repeat(60));
    console.log('\n🎉 All pages successfully deployed and validated!');
    console.log('\n📁 Check: demo/cdn/');
    console.log('   - index.html (Version A)');
    console.log('   - pokemon-by-id/123/index.html (Incremental)');
    console.log('   - pokemon-by-id/124/index.html (Incremental)');
    console.log('\n🌐 Test locally:');
    console.log('   npm run demo:serve');
    console.log('   Visit: http://localhost:55688/\n');
  } catch (err) {
    console.error('\n❌ Pipeline failed:', err.message);
    process.exit(1);
  }
}

runPipeline();
