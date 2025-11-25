#!/usr/bin/env node

import { createServer } from 'http';
import { readFileSync, existsSync, statSync } from 'fs';
import { join, extname } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');
const cdnPath = join(projectRoot, 'demo/cdn');

const PORT = 55688;

const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function serveSPA(req, res) {
  // Parse URL
  let filePath = join(cdnPath, req.url === '/' ? 'index.html' : req.url);

  // If path is a directory, serve index.html
  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    filePath = join(filePath, 'index.html');
  }

  // If file doesn't exist, try with /index.html (SPA routing)
  if (!existsSync(filePath)) {
    const indexPath = join(filePath, 'index.html');
    if (existsSync(indexPath)) {
      filePath = indexPath;
    } else {
      // For SPA routing, serve the main index.html
      filePath = join(cdnPath, 'index.html');
    }
  }

  // Read and serve file
  try {
    const ext = extname(filePath);
    const contentType = mimeTypes[ext] || 'application/octet-stream';
    const content = readFileSync(filePath);

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000',
    });
    res.end(content);

    console.log(`✓ ${req.method} ${req.url} → ${filePath.replace(cdnPath, '')}`);
  } catch (err) {
    res.writeHead(404);
    res.end('404 Not Found');
    console.log(`✗ ${req.method} ${req.url} - Not Found`);
  }
}

if (!existsSync(cdnPath)) {
  console.error('\n❌ Error: demo/cdn/ not found!');
  console.error('   Run: npm run demo:pipeline\n');
  process.exit(1);
}

const server = createServer(serveSPA);

server.listen(PORT, () => {
  console.log('\n🌐 Demo CDN Server Running\n');
  console.log('='.repeat(60));
  console.log(`\n   URL: http://localhost:${PORT}/\n`);
  console.log('   Pages to test:');
  console.log(`   - http://localhost:${PORT}/`);
  console.log(`   - http://localhost:${PORT}/pokemon-by-id/123/`);
  console.log(`   - http://localhost:${PORT}/pokemon-by-id/124/`);
  console.log('\n   Press Ctrl+C to stop\n');
  console.log('='.repeat(60) + '\n');
});
