const test = require('node:test');
const assert = require('node:assert');
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'grocery-'));
process.env.DATA_DIR = dir;
const { server, flushAll } = require('../server.js');
let port;
test.before(() => new Promise(r => server.listen(0, '127.0.0.1', () => { port = server.address().port; r(); })));
test.after(() => { server.close(); });

function req(method, p, body, headers) {
  return new Promise((resolve, reject) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: p, headers: Object.assign({ 'Content-Type': 'application/json' }, headers || {}) }, res => {
      let d = ''; res.on('data', c => d += c); res.on('end', () => resolve({ status: res.statusCode, body: d ? (() => { try { return JSON.parse(d); } catch (e) { return d; } })() : null }));
    });
    r.on('error', reject); if (body) r.write(JSON.stringify(body)); r.end();
  });
}
function listen(id) { // tiny SSE client
  const events = [];
  return new Promise(resolve => {
    const r = http.get({ host: '127.0.0.1', port, path: `/api/lists/${id}/events` }, res => {
      let buf = '';
      res.on('data', c => {
        buf += c; let i;
        while ((i = buf.indexOf('\n\n')) >= 0) {
          const block = buf.slice(0, i); buf = buf.slice(i + 2);
          const ev = (block.match(/^event: (.*)$/m) || [])[1], data = (block.match(/^data: (.*)$/m) || [])[1];
          if (ev) events.push({ ev, data: JSON.parse(data) });
        }
      });
      resolve({ events, close: () => r.destroy() });
    });
  });
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const item = (id, name, t, extra) => Object.assign({ id, name, qty: '', cat: 'other', done: false, deleted: false, by: 'Mum', createdAt: t, updatedAt: t }, extra || {});

test('serves the app', async () => {
  const r = await req('GET', '/');
  assert.strictEqual(r.status, 200);
  assert.match(String(r.body), /全家买菜清单/);
  assert.strictEqual((await req('GET', '/../server.js')).status, 404);
});

test('create, sync live to another phone, newest edit wins, survives restart', async () => {
  const created = await req('POST', '/api/lists', { name: 'Home', ops: [{ item: item('aaaa1', '鸡蛋', 1000) }] });
  assert.strictEqual(created.status, 201);
  const id = created.body.id;
  assert.match(id, /^[a-z0-9]{10}$/);
  assert.strictEqual(created.body.items.length, 1);

  const phoneB = await listen(id);
  await wait(100);
  assert.strictEqual(phoneB.events[0].ev, 'snapshot');

  // phone A adds milk -> phone B gets it
  const now = Date.now();
  let r = await req('POST', `/api/lists/${id}/ops`, { client: 'A', ops: [{ item: item('bbbb2', '牛奶', now) }] });
  assert.strictEqual(r.body.accepted, 1);
  await wait(100);
  const pushed = phoneB.events.find(e => e.ev === 'items');
  assert.ok(pushed, 'phone B got a push');
  assert.strictEqual(pushed.data.items[0].name, '牛奶');

  // an older offline edit does not overwrite a newer one
  await req('POST', `/api/lists/${id}/ops`, { ops: [{ item: item('bbbb2', '牛奶', now + 10, { done: true }) }] });
  r = await req('POST', `/api/lists/${id}/ops`, { ops: [{ item: item('bbbb2', '牛奶', now - 5000, { done: false }) }] });
  assert.strictEqual(r.body.accepted, 0);
  // a clock far in the future is pulled back to now
  await req('POST', `/api/lists/${id}/ops`, { ops: [{ item: item('cccc3', 'x', now + 99e9) }] });

  const snap = (await req('GET', `/api/lists/${id}`)).body;
  const milk = snap.items.find(i => i.id === 'bbbb2');
  assert.strictEqual(milk.done, true);
  assert.ok(snap.items.find(i => i.id === 'cccc3').updatedAt <= Date.now());
  assert.ok(snap.freq.some(f => f.name === '牛奶'));
  phoneB.close();

  flushAll();
  const saved = JSON.parse(fs.readFileSync(path.join(dir, id + '.json'), 'utf8'));
  assert.strictEqual(saved.items.bbbb2.done, true);
});

test('rejects bad input', async () => {
  assert.strictEqual((await req('GET', '/api/lists/nope!!')).status, 400);
  assert.strictEqual((await req('GET', '/api/lists/abcdefghjk')).status, 404);
  const id = (await req('POST', '/api/lists', {})).body.id;
  const r = await req('POST', `/api/lists/${id}/ops`, { ops: [{ item: { id: 'x', name: 'bad id' } }, { item: { id: 'goodid', name: '<img src=x onerror=alert(1)>'.repeat(10) } }, 'junk'] });
  assert.strictEqual(r.body.accepted, 1);
  const snap = (await req('GET', `/api/lists/${id}`)).body;
  assert.strictEqual(snap.items[0].name.length, 120); // long names are cut, never executed (the app uses textContent)
});

test('a malformed address gets an error reply and the server keeps running', async () => {
  assert.strictEqual((await req('GET', '/%')).status, 400);
  assert.strictEqual((await req('GET', '//')).status, 400);
  assert.strictEqual((await req('GET', '/')).status, 200);
});
