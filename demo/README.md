# Demo: Incremental CDN Deployment Pipeline

This demo simulates a real-world incremental deployment strategy where:
1. Initial build is deployed (Version A)
2. New pages are prerendered incrementally (Pokemon 123, 124)
3. All pages coexist on the CDN with different chunk versions

## Quick Start

Run the complete pipeline:

```bash
npm run demo:pipeline
```

This will:
1. ✅ Build Version A (initial)
2. ✅ Deploy to demo/cdn/ (clean)
3. ✅ Prerender Pokemon ID 123
4. ✅ Deploy incrementally (keeps old chunks)
5. ✅ Prerender Pokemon ID 124
6. ✅ Deploy incrementally (accumulates chunks)
7. ✅ Validate all pages exist

## Available Commands

### Run Full Pipeline
```bash
npm run demo:pipeline
```
Runs the complete workflow from build to validation.

### Manual Steps

```bash
# 1. Build
npm run build

# 2. Deploy to demo CDN (clean)
npm run demo:deploy -- --clean

# 3. Prerender specific Pokemon
npm run prerender -- --id=123

# 4. Deploy incrementally (keeps old files)
npm run demo:deploy

# 5. Validate
npm run demo:validate
```

### Serve Demo CDN

```bash
npm run demo:serve
```

Then visit:
- http://localhost:8080/ (Homepage)
- http://localhost:8080/pokemon-by-id/123/ (Ditto)
- http://localhost:8080/pokemon-by-id/124/ (Jynx)

## What Gets Created

After running the pipeline, `demo/cdn/` contains:

```
demo/cdn/
├── index.html                           ← Version A
├── index.csr.html
├── chunk-ABC123.js                      ← Version A chunks
├── chunk-DEF456.js                      ← Version A chunks
├── chunk-XYZ789.js                      ← Pokemon 123 chunks
├── chunk-NEW999.js                      ← Pokemon 124 chunks
├── main-*.js
├── styles-*.css
├── pokemon/
│   ├── bulbasaur/index.html            ← Version A
│   ├── ivysaur/index.html              ← Version A
│   └── ...
└── pokemon-by-id/
    ├── 123/
    │   └── index.html                   ← Incremental (references XYZ789)
    └── 124/
        └── index.html                   ← Incremental (references NEW999)
```

## Key Observations

### Multiple Chunk Versions
The CDN accumulates different chunk versions:
- `chunk-ABC123.js` - Used by Version A pages
- `chunk-XYZ789.js` - Used by Pokemon 123 page
- `chunk-NEW999.js` - Used by Pokemon 124 page

All coexist without conflicts!

### HTML References
Each HTML file references its specific chunks:
```html
<!-- index.html (Version A) -->
<script src="chunk-ABC123.js"></script>

<!-- pokemon-by-id/123/index.html -->
<script src="chunk-XYZ789.js"></script>

<!-- pokemon-by-id/124/index.html -->
<script src="chunk-NEW999.js"></script>
```

### Validation
The validation script checks:
- ✅ All expected HTML files exist
- ✅ Each HTML has Pokemon data
- ✅ Each HTML references valid chunks
- ✅ Multiple chunk versions coexist

## Expected Output

```
🔍 Validating Demo CDN

📄 Checking HTML Pages:

✅ index.html
   Data: Has list
   Chunks: chunk-ABC123.js, main-XXX.js

✅ pokemon-by-id/123/index.html
   Data: ditto
   Chunks: chunk-XYZ789.js, main-XXX.js

✅ pokemon-by-id/124/index.html
   Data: jynx
   Chunks: chunk-NEW999.js, main-XXX.js

📦 JavaScript Bundles:

   Total bundles: 8
   - chunk-ABC123.js
   - chunk-DEF456.js
   - chunk-XYZ789.js
   - chunk-NEW999.js
   - main-XXX.js
   ...

✅ Validation PASSED - All pages are accessible!
```

## Real-World Mapping

This demo simulates:

| Demo Command | Real Production |
|--------------|----------------|
| `npm run demo:deploy --clean` | `aws s3 sync --delete` |
| `npm run demo:deploy` | `aws s3 sync` (no delete) |
| `demo/cdn/` | S3 bucket / CloudFront |
| `npm run demo:serve` | Your CDN serving files |

## Cleanup

To clean the demo and start fresh:

```bash
rm -rf demo/cdn/
npm run demo:pipeline
```
