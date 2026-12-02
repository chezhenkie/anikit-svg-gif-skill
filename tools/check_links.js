const fs = require('fs');
const path = require('path');

// Usage: node tools/check_links.js DIR
// Resolves every relative link in the .md and .html files under DIR.
const root = process.argv[2] || process.cwd();
let fail = 0;
const files = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === '.git' || e.name === 'node_modules') continue;
      walk(p);
    }
    else if (/\.(md|html)$/.test(e.name)) files.push(p);
  }
}
walk(root);

for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  const links = new Set();
  for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) links.add(m[1]);
  for (const m of text.matchAll(/href="([^"]+)"/g)) links.add(m[1]);
  for (const m of text.matchAll(/src="([^"]+)"/g)) links.add(m[1]);
  for (const link of links) {
    if (/^(https?:|mailto:|#|data:)/.test(link)) continue;
    const target = link.split('#')[0].split('?')[0];
    if (!target) continue;
    if (!fs.existsSync(path.resolve(path.dirname(file), target))) {
      fail++;
      console.log('FAIL ' + path.relative(root, file) + ' -> ' + link);
    }
  }
}
console.log(fail === 0 ? 'links resolve: PASS' : 'link failures: ' + fail);
process.exit(fail ? 1 : 0);
