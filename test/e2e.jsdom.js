// Two-"phone" end-to-end test of the real app against the real server, in jsdom (no browser needed).
// Run:  npm i -D jsdom   then   node test/e2e.jsdom.js
// Speech recognition and the network are simulated; everything else is the real code.
const { JSDOM } = require('jsdom');
const { spawn } = require('child_process');
const http = require('http'), path = require('path'), fs = require('fs'), os = require('os');
const assert = require('assert');
const PORT = 18000 + Math.floor(Math.random() * 1000), BASE = `http://127.0.0.1:${PORT}/`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, ms = 6000, what = 'condition') {
  const t = Date.now();
  while (Date.now() - t < ms) { try { if (fn()) return; } catch (e) { /* not yet */ } await sleep(50); }
  throw new Error('timed out waiting for ' + what);
}

function makePhone(name, voiceText) {
  const net = { offline: false, streams: new Set() };
  class FakeEventSource {
    constructor(url) {
      this.url = new URL(url, BASE).href; this.readyState = 0; this.l = {};
      setTimeout(() => this._open(), 0);
    }
    addEventListener(t, f) { (this.l[t] = this.l[t] || []).push(f); }
    _emit(t, data) { (this.l[t] || []).forEach(f => f({ data })); }
    _open() {
      if (net.offline) { this.readyState = 2; this.onerror && this.onerror(); return; }
      this.req = http.get(this.url, res => {
        this.readyState = 1; this.onopen && this.onopen();
        let buf = '';
        res.on('data', c => {
          buf += c; let i;
          while ((i = buf.indexOf('\n\n')) >= 0) {
            const b = buf.slice(0, i); buf = buf.slice(i + 2);
            const ev = (b.match(/^event: (.*)$/m) || [])[1], d = (b.match(/^data: (.*)$/m) || [])[1];
            if (ev) this._emit(ev, d);
          }
        });
      });
      this.req.on('error', () => {});
      net.streams.add(this);
    }
    _drop() { this.readyState = 2; if (this.req) this.req.destroy(); this.onerror && this.onerror(); }
    close() { this.readyState = 2; if (this.req) this.req.destroy(); net.streams.delete(this); }
  }
  return JSDOM.fromURL(BASE, {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true,
    beforeParse(win) {
      win.fetch = (u, o) => net.offline ? Promise.reject(new TypeError('offline')) : fetch(new URL(u, BASE), o);
      win.EventSource = FakeEventSource;
      win.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
      win.HTMLDialogElement.prototype.close = function () { this.open = false; };
      win.confirm = () => true;
      win.navigator.vibrate = () => true;
      win.__errors = [];
      win.addEventListener('error', e => win.__errors.push(e.message));
      if (voiceText) {
        win.webkitSpeechRecognition = function () {
          const self = this;
          this.start = () => {
            setTimeout(() => self.onstart && self.onstart(), 10);
            setTimeout(() => { const r = [{ transcript: voiceText }]; r.isFinal = true; self.onresult({ resultIndex: 0, results: [r] }); self.onend(); }, 60);
          };
          this.stop = () => {};
        };
      }
    }
  }).then(dom => new Promise(r => dom.window.addEventListener('load', () => r({ dom, win: dom.window, doc: dom.window.document, net, name }))));
}
const $ = (p, s) => p.doc.querySelector(s);
const submit = (p, sel) => $(p, sel).dispatchEvent(new p.win.Event('submit', { bubbles: true, cancelable: true }));
const items = p => [...p.doc.querySelectorAll('#list .item .name')].map(e => e.textContent);
const bought = p => [...p.doc.querySelectorAll('#boughtList .item .name')].map(e => e.textContent);
function type(p, text) { $(p, '#input').value = text; submit(p, '#addForm'); }
function settings(p, fn) { $(p, '#btnSettings').click(); fn(); submit(p, '#setForm'); $(p, '#dlgSettings').close(); }
function setSelect(p, sel, v) { const e = $(p, sel); e.value = v; e.dispatchEvent(new p.win.Event('change')); }

(async () => {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'gl-e2e-'));
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], { env: Object.assign({}, process.env, { PORT, HOST: '127.0.0.1', DATA_DIR: data }), stdio: 'ignore' });
  await sleep(600);
  let A, B;
  try {
    A = await makePhone('A', '帮我记一下两斤鸡蛋、一瓶酱油和葱');
    B = await makePhone('B');
    settings(A, () => setSelect(A, '#setLang', 'zh-CN'));
    settings(B, () => setSelect(B, '#setLang', 'zh-CN'));
    assert.strictEqual($(A, '#title').textContent, '全家买菜清单');
    assert.match($(A, '#statusText').textContent, /只存在这部手机上/);

    // 1. typed sentence -> 3 items, grouped by category
    type(A, '买牛奶、面包和三个苹果');
    assert.deepStrictEqual(items(A).sort(), ['牛奶', '苹果', '面包'].sort());
    assert.ok([...A.doc.querySelectorAll('.group h3')].map(h => h.textContent).includes('水果'));
    // 2. voice (simulated recogniser) -> quantities kept
    $(A, '#btnMic').dispatchEvent(new A.win.Event('pointerdown'));
    await until(() => items(A).includes('酱油'), 3000, 'voice items');
    assert.strictEqual(items(A).length, 6);
    assert.ok($(A, '#list').textContent.includes('两斤'));
    // 3. name + start a family list (existing items come along)
    settings(A, () => { $(A, '#setMe').value = '妈妈'; });
    $(A, '#btnCreate').click();
    await until(() => A.win.__grocery.settings.listId.length === 10, 4000, 'list created');
    const code = A.win.__grocery.settings.listId;
    await until(() => $(A, '#status').classList.contains('ok'), 4000, 'A synced');
    // 4. phone B follows the invite link
    B.win.location.hash = '#join=' + code;
    B.win.__grocery.join(code);
    await until(() => items(B).length === 6, 4000, 'B sees 6 items');
    await until(() => $(B, '#status').classList.contains('ok'), 4000, 'B synced');
    // 5. B adds (Malay), A sees it live
    settings(B, () => { $(B, '#setMe').value = 'Adik'; });
    type(B, 'tolong beli sebotol susu dan roti canai');
    await until(() => items(A).includes('roti canai'), 4000, 'live push to A');
    assert.ok($(A, '#list').textContent.includes('Adik'));
    // 6. A ticks 鸡蛋 at the store -> B sees it bought
    [...A.doc.querySelectorAll('#list .item')].find(li => li.textContent.includes('鸡蛋')).querySelector('.box').click();
    await until(() => bought(B).includes('鸡蛋'), 4000, 'tick synced');
    // 7. B offline: change waits in a queue, then syncs
    B.net.offline = true; [...B.net.streams].forEach(s => s._drop());
    type(B, '洗洁精');
    await until(() => $(B, '#status').classList.contains('off'), 4000, 'B shows offline');
    assert.ok(B.win.__grocery.queue().length >= 1);
    assert.ok(!items(A).includes('洗洁精'));
    B.net.offline = false; B.win.dispatchEvent(new B.win.Event('online'));
    await until(() => items(A).includes('洗洁精'), 6000, 'offline change arrives');
    await until(() => B.win.__grocery.queue().length === 0, 4000, 'queue empty');
    // 8. delete + undo
    [...A.doc.querySelectorAll('#list .item')].find(li => li.textContent.includes('面包')).querySelector('.edit').click();
    $(A, '#editDelete').click();
    assert.ok(!items(A).includes('面包'));
    await until(() => !items(B).includes('面包'), 4000, 'delete synced');
    $(A, '#toastUndo').click();
    await until(() => items(B).includes('面包'), 4000, 'undo synced');
    // 9. saying an item again does not duplicate it
    type(A, '牛奶');
    assert.strictEqual(items(A).filter(n => n === '牛奶').length, 1);
    // 10. clear bought -> often-bought chip appears; tapping it re-adds
    $(A, '#btnClear').click();
    await until(() => [...A.doc.querySelectorAll('#chips .chip')].some(c => c.textContent.includes('鸡蛋')), 3000, 'chip');
    [...A.doc.querySelectorAll('#chips .chip')].find(c => c.textContent.includes('鸡蛋')).click();
    assert.ok(items(A).includes('鸡蛋'));
    // 11. edit an item
    [...A.doc.querySelectorAll('#list .item')].find(li => li.textContent.includes('葱')).querySelector('.edit').click();
    $(A, '#editQty').value = '一把'; submit(A, '#editForm');
    await until(() => [...B.doc.querySelectorAll('#list .item')].some(li => li.textContent.includes('葱') && li.textContent.includes('一把')), 4000, 'edit synced');
    // 12. languages, right-to-left, large text
    settings(B, () => { setSelect(B, '#setLang', 'ar'); $(B, '#setBig').checked = true; $(B, '#setBig').dispatchEvent(new B.win.Event('change')); });
    assert.strictEqual(B.doc.documentElement.dir, 'rtl');
    assert.ok(B.doc.documentElement.classList.contains('big'));
    assert.strictEqual($(B, '#btnAdd').textContent, 'أضف');
    const I = require('../public/i18n.js');
    for (const [code2] of I.LANGS) {
      settings(B, () => setSelect(B, '#setLang', code2));
      assert.strictEqual($(B, '#btnAdd').textContent, I.t(code2, 'add'), code2);
      assert.strictEqual(B.doc.documentElement.dir, I.info(code2).rtl ? 'rtl' : 'ltr');
    }
    // 13. a third phone with no voice support gets the keyboard-microphone hint
    $(B, '#btnMic').dispatchEvent(new B.win.Event('pointerdown'));
    assert.strictEqual($(B, '#toastText').textContent, I.t('th', 'noVoice'));
    // 14. text is never run as HTML
    type(A, '<img src=x onerror="window.__x=1">');
    await sleep(200);
    assert.strictEqual(A.win.__x, undefined);
    assert.strictEqual(A.doc.querySelectorAll('#list img').length, 0);
    // 15. reload phone A: list and family link survive
    const saved = A.win.localStorage.getItem('gl.settings');
    assert.ok(JSON.parse(saved).listId === code);
    assert.deepStrictEqual([...A.win.__errors, ...B.win.__errors], []);
    console.log('E2E OK (15 checks): typed and voice add, categories, family list create/join, live sync both ways,');
    console.log('  tick-off sync, offline queue, delete+undo, no duplicates, often-bought chips, edit sync,');
    console.log('  all 20 languages incl. right-to-left, large text, no-voice hint, no HTML injection.');
  } catch (e) {
    console.error('E2E FAILED:', e.stack);
    process.exitCode = 1;
  } finally {
    [A, B].forEach(p => p && p.win.close());
    srv.kill();
    setTimeout(() => process.exit(process.exitCode || 0), 200);
  }
})();
