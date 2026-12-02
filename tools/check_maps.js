// Usage: node tools/check_maps.js docs/anikit-maps
// Checks the seven crate map pages for ASCII, LF endings, resolved links and
// the map-specific markup.
const fs = require('fs');
const path = require('path');

const dir = process.argv[2];
let fail = 0;
function bad(file, msg) { fail++; console.log('FAIL ' + file + ': ' + msg); }
function ok(file, msg) { console.log('PASS ' + file + ': ' + msg); }

const files = fs.readdirSync(dir).filter((f) => f.endsWith('.html')).sort();
if (files.length !== 7) { console.log('FAIL count: ' + files.length + ' pages'); fail++; }

for (const name of files) {
  const buf = fs.readFileSync(path.join(dir, name));
  const text = buf.toString('latin1');
  const utf8 = buf.toString('utf8');

  let ascii = true;
  for (const b of buf) {
    if (b === 0x0a || b === 0x09) continue;
    if (b === 0x0d) { ascii = false; bad(name, 'CR byte at offset ' + buf.indexOf(13)); break; }
    if (b < 0x20 || b > 0x7e) { ascii = false; bad(name, 'non-ASCII byte 0x' + b.toString(16)); break; }
  }
  if (ascii) ok(name, 'ascii, LF only');
  if (utf8 !== text) bad(name, 'decoding differs');

  for (const leftover of ['page title', 'Diagram slot', 'Page copy', 'one sentence naming']) {
    if (text.includes(leftover)) bad(name, 'leftover ' + JSON.stringify(leftover));
  }

  const h1 = (text.match(/<h1>/g) || []).length;
  const sub = (text.match(/class="sub"/g) || []).length;
  const foot = (text.match(/<footer><\/footer>/g) || []).length;
  const main = (text.match(/<main>/g) || []).length;
  if (h1 !== 1 || sub !== 1 || foot !== 1 || main !== 1) bad(name, 'shell counts h1=' + h1 + ' sub=' + sub + ' footer=' + foot + ' main=' + main);

  const ids = [...text.matchAll(/<marker id="([^"]+)"/g)].map((m) => m[1]);
  for (const id of ids) {
    const uses = text.split('url(#' + id + ')').length - 1;
    if (uses === 0) bad(name, 'marker ' + id + ' is never used');
  }
  const refs = [...text.matchAll(/marker-end="url\(#([^)]+)\)"/g)].map((m) => m[1]);
  for (const ref of refs) if (!ids.includes(ref)) bad(name, 'missing marker ' + ref);

  const svgs = [...text.matchAll(/<svg[^>]*viewBox="0 0 (\d+) (\d+)"[^>]*>([\s\S]*?)<\/svg>/g)];
  if (svgs.length < 1) bad(name, 'no svg');
  for (const m of svgs) {
    const W = Number(m[1]), H = Number(m[2]);
    const body = m[3];
    const stack = [];
    let broken = null;
    const tokens = body.match(/<\/?[a-zA-Z][^>]*>/g) || [];
    for (const tok of tokens) {
      const closing = tok.startsWith('</');
      const tag = (/^<\/?([a-zA-Z0-9-]+)/.exec(tok) || [])[1];
      const self = /\/>$/.test(tok);
      if (closing) {
        if (stack.pop() !== tag) { broken = 'unbalanced </' + tag + '>'; break; }
      } else if (!self) {
        stack.push(tag);
      }
      const nums = [...tok.matchAll(/(?:x|y|cx|cy|width|height|x1|y1|x2|y2)="(-?[\d.]+)"/g)].map((n) => Number(n[1]));
      if (nums.some((n) => !Number.isFinite(n))) { broken = 'bad number in ' + tok.slice(0, 60); break; }
    }
    if (!broken && stack.length) broken = 'unclosed ' + stack.join(',');
    if (broken) bad(name, 'svg ' + W + 'x' + H + ': ' + broken);
    else ok(name, 'svg ' + W + 'x' + H + ' balanced');

    for (const t of body.matchAll(/<text class="([^"]+)" x="(-?[\d.]+)" y="(-?[\d.]+)"[^>]*>([^<]*)<\/text>/g)) {
      const cls = t[1], x = Number(t[2]), y = Number(t[3]), content = t[4];
      if (x < 0 || x > W || y < 0 || y > H) bad(name, 'text outside viewBox at ' + x + ',' + y);
      if (/text-anchor/.test(t[0])) continue;
      const factor = { t: 8.0, d: 6.4, side: 5.8, cap: 5.8 }[cls] || 6.4;
      const width = content.length * factor;
      const rects = [...body.matchAll(/<rect class="[^"]+" x="(-?[\d.]+)" y="(-?[\d.]+)" width="(-?[\d.]+)" height="(-?[\d.]+)"/g)]
        .map((r) => r.slice(1).map(Number))
        .filter((r) => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]);
      if (!rects.length) continue;
      const r = rects.sort((a, b) => a[2] * a[3] - b[2] * b[3])[0];
      if (x + width > r[0] + r[2] - 4) {
        bad(name, 'text overflows ' + cls + ' "' + content + '" est ' + Math.round(x + width) + ' > ' + (r[0] + r[2]));
      }
    }
    for (const r of body.matchAll(/<rect class="[^"]+" x="(-?[\d.]+)" y="(-?[\d.]+)" width="(-?[\d.]+)" height="(-?[\d.]+)"/g)) {
      const [x, y, w, h] = r.slice(1).map(Number);
      if (x < 0 || y < 0 || x + w > W || y + h > H) bad(name, 'rect outside viewBox ' + [x, y, w, h].join(','));
    }
  }

  const rows = (text.match(/<tr[ >]/g) || []).length;
  ok(name, 'bytes ' + buf.length + ', table rows ' + rows);
}
console.log(fail === 0 ? 'ALL PASS' : 'FAILURES ' + fail);
process.exit(fail === 0 ? 0 : 1);
