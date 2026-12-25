#!/usr/bin/env node
/*
 * Family Grocery List — sync server.  Zero dependencies: needs only Node.js 18+.
 *
 *   node server.js                 -> http://localhost:8080
 *   PORT=3000 node server.js
 *   FAMILY_PASSWORD=xxxx node server.js   (optional: every phone must enter it once)
 *
 * What it does
 *   - serves the app (public/)
 *   - keeps each family list in data/<listId>.json
 *   - pushes every change to all open phones at once (Server-Sent Events)
 *   - merges changes made offline: newest edit of each item wins
 *
 * MIT licence (see LICENSE).
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = parseInt(process.env.PORT || '8080', 10);
const HOST = process.env.HOST || '0.0.0.0';
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(__dirname, 'data'));
const PUBLIC_DIR = path.join(__dirname, 'public');
const PASSWORD = process.env.FAMILY_PASSWORD || '';
const MAX_BODY = 256 * 1024;
const MAX_ITEMS = 3000;
const KEEP_DELETED_MS = 30 * 24 * 3600 * 1000; // tombstones let offline phones learn about deletes

fs.mkdirSync(DATA_DIR, { recursive: true });

const lists = new Map();   // id -> list object
const clients = new Map(); // id -> Set(res)
const saveTimers = new Map();

const ID_RE = /^[a-z0-9]{6,32}$/;
const ITEM_ID_RE = /^[A-Za-z0-9_-]{4,64}$/;
const CATS = ['veg', 'fruit', 'meat', 'dairy', 'staple', 'drink', 'snack', 'condiment', 'household', 'other'];
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'; // no 0/o/1/l/i: easy to read aloud

function newListId() {
  const bytes = crypto.randomBytes(10);
  let s = '';
  for (const b of bytes) s += ALPHABET[b % ALPHABET.length];
  return s;
}

function listFile(id) { return path.join(DATA_DIR, id + '.json'); }

function loadList(id) {
  if (lists.has(id)) return lists.get(id);
  const f = listFile(id);
  if (!fs.existsSync(f)) return null;
  try {
    const l = JSON.parse(fs.readFileSync(f, 'utf8'));
    lists.set(id, l);
    return l;
  } catch (e) {
    console.error('Cannot read', f, e.message);
    return null;
  }
}

function saveSoon(list) {
  if (saveTimers.has(list.id)) return;
  saveTimers.set(list.id, setTimeout(() => {
    saveTimers.delete(list.id);
    const f = listFile(list.id), tmp = f + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(list));
    fs.renameSync(tmp, f); // atomic: a crash never leaves half a file
  }, 300));
}
function flushAll() {
  for (const [id, timer] of saveTimers) {
    clearTimeout(timer);
    saveTimers.delete(id);
    const l = lists.get(id);
    if (l) fs.writeFileSync(listFile(id), JSON.stringify(l));
  }
}

function cleanText(v, max) {
  if (typeof v !== 'string') return '';
  return v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
}

function sanitizeItem(it) {
  if (!it || typeof it !== 'object' || !ITEM_ID_RE.test(String(it.id || ''))) return null;
  const name = cleanText(it.name, 120);
  if (!name && !it.deleted) return null;
  const now = Date.now();
  let t = Number(it.updatedAt);
  if (!isFinite(t) || t <= 0) t = now;
  if (t > now + 5 * 60 * 1000) t = now; // a phone with a wrong clock must not win forever
  return {
    id: String(it.id),
    name,
    qty: cleanText(it.qty, 40),
    cat: CATS.includes(it.cat) ? it.cat : 'other',
    done: !!it.done,
    deleted: !!it.deleted,
    by: cleanText(it.by, 30),
    createdAt: Number(it.createdAt) || t,
    updatedAt: t
  };
}

// Apply a batch of changes. Returns the items that actually changed.
function applyOps(list, ops) {
  const changed = [];
  for (const op of ops.slice(0, 500)) {
    const item = sanitizeItem(op && op.item);
    if (!item) continue;
    const cur = list.items[item.id];
    if (cur && cur.updatedAt >= item.updatedAt) continue; // older edit: ignore (newest wins)
    if (!cur && Object.keys(list.items).length >= MAX_ITEMS) continue;
    if (!cur && !item.deleted) {
      const k = item.name.toLowerCase();
      list.freq[k] = { name: item.name, cat: item.cat, n: ((list.freq[k] && list.freq[k].n) || 0) + 1, last: item.updatedAt };
    }
    list.items[item.id] = item;
    changed.push(item);
  }
  if (changed.length) {
    list.rev = (list.rev || 0) + 1;
    list.updatedAt = Date.now();
    pruneTombstones(list);
    saveSoon(list);
  }
  return changed;
}

function pruneTombstones(list) {
  const cutoff = Date.now() - KEEP_DELETED_MS;
  for (const [id, it] of Object.entries(list.items)) if (it.deleted && it.updatedAt < cutoff) delete list.items[id];
  const f = Object.values(list.freq);
  if (f.length > 300) {
    f.sort((a, b) => b.n - a.n || b.last - a.last);
    list.freq = {};
    f.slice(0, 200).forEach(x => { list.freq[x.name.toLowerCase()] = x; });
  }
}

function snapshot(list) {
  const freq = Object.values(list.freq).sort((a, b) => b.n - a.n || b.last - a.last).slice(0, 30);
  return { id: list.id, name: list.name, rev: list.rev, items: Object.values(list.items), freq };
}

function broadcast(id, event, data, except) {
  const set = clients.get(id);
  if (!set) return;
  const msg = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of set) if (res !== except) res.write(msg);
}

function send(res, code, obj, headers) {
  const body = typeof obj === 'string' ? obj : JSON.stringify(obj);
  res.writeHead(code, Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, headers || {}));
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => {
      size += c.length;
      if (size > MAX_BODY) { reject(Object.assign(new Error('too large'), { code: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); }
      catch (e) { reject(Object.assign(new Error('bad json'), { code: 400 })); }
    });
    req.on('error', reject);
  });
}

function passwordOk(req, url) {
  if (!PASSWORD) return true;
  const given = req.headers['x-family-password'] || url.searchParams.get('pw') || '';
  const a = Buffer.from(String(given)), b = Buffer.from(PASSWORD);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// very small rate limit: 120 writes per minute per address
const hits = new Map();
function rateOk(req) {
  const ip = req.socket.remoteAddress || '?', now = Date.now();
  const h = hits.get(ip) || { n: 0, t: now };
  if (now - h.t > 60000) { h.n = 0; h.t = now; }
  h.n++; hits.set(ip, h);
  return h.n <= 120;
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8' };

function serveStatic(req, res, url) {
  let p;
  try { p = decodeURIComponent(url.pathname); } catch (e) { return send(res, 400, { error: 'bad path' }); }
  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(PUBLIC_DIR, p));
  if (!file.startsWith(PUBLIC_DIR + path.sep)) return send(res, 403, { error: 'forbidden' });
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, { error: 'not found' });
    const ext = path.extname(file);
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' || p === '/sw.js' ? 'no-cache' : 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer'
    });
    fs.createReadStream(file).pipe(res);
  });
}

async function handleApi(req, res, url) {
  const parts = url.pathname.split('/').filter(Boolean); // ['api','lists',id,'ops']
  if (!passwordOk(req, url)) return send(res, 401, { error: 'password' });

  if (parts[1] === 'ping') return send(res, 200, { ok: true, password: !!PASSWORD });

  if (parts[1] !== 'lists') return send(res, 404, { error: 'not found' });

  // create a family list
  if (parts.length === 2 && req.method === 'POST') {
    if (!rateOk(req)) return send(res, 429, { error: 'slow down' });
    const body = await readBody(req);
    const id = newListId();
    const list = { id, name: cleanText(body.name, 60), rev: 0, createdAt: Date.now(), updatedAt: Date.now(), items: {}, freq: {} };
    if (Array.isArray(body.ops)) applyOps(list, body.ops); // bring the phone's own items along
    lists.set(id, list);
    saveSoon(list);
    return send(res, 201, snapshot(list));
  }

  const id = String(parts[2] || '').toLowerCase();
  if (!ID_RE.test(id)) return send(res, 400, { error: 'bad list id' });
  const list = loadList(id);
  if (!list) return send(res, 404, { error: 'no such list' });

  if (parts.length === 3 && req.method === 'GET') return send(res, 200, snapshot(list));

  if (parts[3] === 'ops' && req.method === 'POST') {
    if (!rateOk(req)) return send(res, 429, { error: 'slow down' });
    const body = await readBody(req);
    const changed = applyOps(list, Array.isArray(body.ops) ? body.ops : []);
    if (changed.length) broadcast(id, 'items', { rev: list.rev, items: changed, from: cleanText(body.client, 40) });
    return send(res, 200, { rev: list.rev, accepted: changed.length });
  }

  if (parts[3] === 'name' && req.method === 'POST') {
    const body = await readBody(req);
    list.name = cleanText(body.name, 60);
    saveSoon(list);
    broadcast(id, 'name', { name: list.name });
    return send(res, 200, { ok: true });
  }

  if (parts[3] === 'events' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write('retry: 3000\n');
    res.write(`event: snapshot\ndata: ${JSON.stringify(snapshot(list))}\n\n`);
    if (!clients.has(id)) clients.set(id, new Set());
    clients.get(id).add(res);
    const ping = setInterval(() => res.write(': ping\n\n'), 25000);
    req.on('close', () => { clearInterval(ping); const s = clients.get(id); if (s) s.delete(res); });
    return;
  }
  return send(res, 405, { error: 'method' });
}

const server = http.createServer((req, res) => {
  let url; // a malformed address must get an error reply, never stop the server
  try { url = new URL(req.url, 'http://x'); } catch (e) { return send(res, 400, { error: 'bad url' }); }
  if (url.pathname.startsWith('/api/')) {
    handleApi(req, res, url).catch(e => send(res, Number.isInteger(e.code) ? e.code : 500, { error: e.message || 'error' }));
  } else if (req.method === 'GET' || req.method === 'HEAD') {
    serveStatic(req, res, url);
  } else send(res, 405, { error: 'method' });
});

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    const os = require('os');
    console.log(`Family Grocery List is running.  全家买菜清单已启动。`);
    console.log(`  On this computer / 本机:   http://localhost:${PORT}`);
    for (const nets of Object.values(os.networkInterfaces())) for (const n of nets || [])
      if (n.family === 'IPv4' && !n.internal) console.log(`  Same Wi-Fi / 同一 Wi-Fi:  http://${n.address}:${PORT}`);
    console.log(`  Data / 数据: ${DATA_DIR}${PASSWORD ? '\n  Password is ON / 已设家庭密码' : ''}`);
  });
  const stop = () => { flushAll(); process.exit(0); };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

module.exports = { server, applyOps, sanitizeItem, flushAll, newListId };
