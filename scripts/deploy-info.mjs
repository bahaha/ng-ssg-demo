#!/usr/bin/env node

import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

const distPath = 'dist/ng-ssr/browser';

console.log('\n📦 Deployment Information\n');
console.log('=' .repeat(60));

// Get all HTML files
function findHtmlFiles(dir, baseDir = dir) {
  let results = [];
  const files = readdirSync(dir);

  for (const file of files) {
    const filePath = join(dir, file);
    const stat = statSync(filePath);

    if (stat.isDirectory()) {
      results = results.concat(findHtmlFiles(filePath, baseDir));
    } else if (file === 'index.html') {
      const relativePath = filePath.replace(baseDir + '/', '');
      results.push(relativePath);
    }
  }

  return results;
}

// Get JS/CSS bundles
const jsFiles = readdirSync(distPath)
  .filter(f => f.endsWith('.js') && !f.endsWith('.map'))
  .sort();

const cssFiles = readdirSync(distPath)
  .filter(f => f.endsWith('.css'))
  .sort();

// Display HTML files
console.log('\n📄 HTML Files (Short Cache):');
console.log('   Cache-Control: public, max-age=0, must-revalidate\n');
const htmlFiles = findHtmlFiles(distPath);
htmlFiles.forEach(f => console.log(`   ✓ ${f}`));

// Display JS bundles
console.log('\n📦 JavaScript Bundles (Long Cache):');
console.log('   Cache-Control: public, max-age=31536000, immutable\n');
jsFiles.forEach(f => {
  const size = statSync(join(distPath, f)).size;
  const sizeKB = (size / 1024).toFixed(2);
  console.log(`   ✓ ${f} (${sizeKB} KB)`);
});

// Display CSS bundles
if (cssFiles.length > 0) {
  console.log('\n🎨 CSS Bundles (Long Cache):');
  console.log('   Cache-Control: public, max-age=31536000, immutable\n');
  cssFiles.forEach(f => {
    const size = statSync(join(distPath, f)).size;
    const sizeKB = (size / 1024).toFixed(2);
    console.log(`   ✓ ${f} (${sizeKB} KB)`);
  });
}

// Summary
console.log('\n' + '=' .repeat(60));
console.log('\n📊 Summary:');
console.log(`   HTML files: ${htmlFiles.length}`);
console.log(`   JS bundles: ${jsFiles.length}`);
console.log(`   CSS bundles: ${cssFiles.length}`);

// AWS S3 example commands
console.log('\n' + '=' .repeat(60));
console.log('\n🚀 Example AWS S3 Deploy Commands:\n');

console.log('# Upload HTML files (short cache)');
console.log('aws s3 sync dist/ng-ssr/browser/ s3://YOUR-BUCKET/ \\');
console.log('  --exclude "*" --include "*.html" \\');
console.log('  --cache-control "public,max-age=0,must-revalidate"\n');

console.log('# Upload JS/CSS bundles (long cache)');
console.log('aws s3 sync dist/ng-ssr/browser/ s3://YOUR-BUCKET/ \\');
console.log('  --exclude "*" --include "*.js" --include "*.css" \\');
console.log('  --cache-control "public,max-age=31536000,immutable"\n');

console.log('=' .repeat(60) + '\n');
