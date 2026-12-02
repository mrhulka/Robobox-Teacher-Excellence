// After each build: put a content hash on index.html's own CSS/JS links, so phones and the CDN always fetch the
// new files after a deploy instead of serving yesterday's copy. Run by `npm run build`.
const fs = require('fs'), crypto = require('crypto');
const html = fs.readFileSync('index.html', 'utf8').replace(/(href|src)="((?:dist\/\w+\.js)|styles\.css)(?:\?v=\w+)?"/g, (_, a, f) =>
  `${a}="${f}?v=${crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 10)}"`);
fs.writeFileSync('index.html', html);
