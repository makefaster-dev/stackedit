// Pre-generate .br and .gz siblings for compressible static assets in dist/
// so the server can send precompressed responses instead of compressing at
// runtime (denser output, no per-request CPU).
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const distDir = path.join(__dirname, '../dist');
const compressibleExts = ['.js', '.css', '.html', '.json', '.svg', '.xml', '.txt', '.appcache', '.webapp'];
const minSize = 1024;

const walk = (dir) => {
  fs.readdirSync(dir).forEach((name) => {
    const filePath = path.join(dir, name);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      walk(filePath);
      return;
    }
    const ext = path.extname(name);
    // Source maps are never on the critical path, don't spend time on them
    if (name.endsWith('.map') || compressibleExts.indexOf(ext) === -1 || stat.size < minSize) {
      return;
    }
    const content = fs.readFileSync(filePath);
    const brotli = zlib.brotliCompressSync(content, {
      params: {
        [zlib.constants.BROTLI_PARAM_QUALITY]: 11,
        [zlib.constants.BROTLI_PARAM_SIZE_HINT]: content.length,
      },
    });
    if (brotli.length < content.length) {
      fs.writeFileSync(`${filePath}.br`, brotli);
    }
    const gzip = zlib.gzipSync(content, { level: 9 });
    if (gzip.length < content.length) {
      fs.writeFileSync(`${filePath}.gz`, gzip);
    }
  });
};

walk(distDir);
console.log('Precompressed static assets in dist/');
