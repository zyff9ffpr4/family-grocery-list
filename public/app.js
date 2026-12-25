/*
 * app.js — the phone app. Works offline; syncs with server.js when a family list is set up.
 * MIT licence (see LICENSE).
 */
(function () {
  'use strict';
  var I18N = window.GroceryI18n, P = window.GroceryParser;
  var $ = function (id) { return document.getElementById(id); };
  var LS = window.localStorage;

  // ---------- settings & storage ----------
  function load(key, def) { try { var v = JSON.parse(LS.getItem(key)); return v == null ? def : v; } catch (e) { return def; } }
  function store(key, v) { try { LS.setItem(key, JSON.stringify(v)); } catch (e) { /* storage full or private mode */ } }

  var S = load('gl.settings', null) || {
    lang: I18N.pick(navigator.language || 'en'), big: false, me: '', listId: '', server: '', pw: ''
  };
  var clientId = load('gl.client', '') || uid();
  store('gl.client', clientId);

  var items = {}, queue = [], freq = {}, listName = '';
  function scope() { return S.listId ? S.listId : 'local'; }
  function loadScope() {
    items = load('gl.items.' + scope(), {});
    queue = S.listId ? load('gl.queue.' + scope(), []) : [];
    freq = load('gl.freq.' + scope(), {});
    listName = load('gl.name.' + scope(), '');
  }
  function saveItems() { store('gl.items.' + scope(), items); }
  function saveQueue() { if (S.listId) store('gl.queue.' + scope(), queue); }
  function saveFreq() { store('gl.freq.' + scope(), freq); }
  function saveSettings() { store('gl.settings', S); }

  function uid() {
    var a = new Uint8Array(9); (window.crypto || window.msCrypto).getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return 'abcdefghijkmnopqrstuvwxyz23456789ABCDEFGHJKLMNPQRSTUVWXYZ'[b % 57]; }).join('');
  }
  function T(key, vars) { return I18N.t(S.lang, key, vars); }
  function base() { return (S.server || '').replace(/\/+$/, ''); }
  function apiUrl(path) { return base() + '/api' + path; }
  function headers() { var h = { 'Content-Type': 'application/json' }; if (S.pw) h['X-Family-Password'] = S.pw; return h; }

  // ---------- item operations ----------
  function active() { return Object.keys(items).map(function (k) { return items[k]; }).filter(function (i) { return !i.deleted; }); }
  function findOpenByName(name) {
    var k = name.toLowerCase();
    return active().filter(function (i) { return i.name.toLowerCase() === k; })
      .sort(function (a, b) { return (a.done - b.done) || (b.updatedAt - a.updatedAt); })[0];
  }
  function put(item, noSync) {
    item.updatedAt = Math.max(Date.now(), (items[item.id] && items[item.id].updatedAt + 1) || 0);
    items[item.id] = item;
    saveItems();
    if (S.listId && !noSync) { queue.push({ item: item }); saveQueue(); flush(); }
  }
  function bumpFreq(item) {
    var k = item.name.toLowerCase();
    freq[k] = { name: item.name, cat: item.cat, n: ((freq[k] && freq[k].n) || 0) + 1, last: Date.now() };
    saveFreq();
  }

  function addText(text) {
    var parsed = P.parse(text, S.lang);
    if (!parsed.length) return [];
    var names = [], flashIds = [];
    parsed.forEach(function (p) {
      var ex = findOpenByName(p.name);
      if (ex) {
        var copy = Object.assign({}, ex, { done: false });
        if (p.qty) copy.qty = p.qty;
        put(copy); flashIds.push(copy.id);
      } else {
        var it = { id: uid(), name: p.name, qty: p.qty, cat: P.guessCategory(p.name), done: false, deleted: false, by: S.me || '', createdAt: Date.now() };
        put(it); bumpFreq(it); flashIds.push(it.id);
      }
      names.push(p.qty ? p.name + ' ' + p.qty : p.name);
    });
    render(flashIds);
    toast(T('added', { x: names.join(sepFor()) }));
    return parsed;
  }
  function sepFor() { return /^(zh|ja)/.test(S.lang) ? '、' : /^(ar|ur)/.test(S.lang) ? '، ' : ', '; }

  function toggle(id) {
    var it = items[id]; if (!it) return;
    put(Object.assign({}, it, { done: !it.done }));
    render();
    if (navigator.vibrate) navigator.vibrate(30);
  }
  function remove(id) {
    var it = items[id]; if (!it) return;
    var before = Object.assign({}, it);
    put(Object.assign({}, it, { deleted: true }));
    render();
    toast(T('removed', { x: it.name }), function () { put(Object.assign({}, before, { deleted: false })); render(); });
  }
  function clearBought() {
    var done = active().filter(function (i) { return i.done; });
    if (!done.length) return;
    var backup = done.map(function (i) { return Object.assign({}, i); });
    done.forEach(function (i) { put(Object.assign({}, i, { deleted: true })); });
    render();
    toast(T('removed', { x: done.length + ' ✓' }), function () {
      backup.forEach(function (b) { put(Object.assign({}, b, { deleted: false })); }); render();
    });
  }

  // ---------- rendering (textContent only: user text never becomes HTML) ----------
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function itemRow(it, flashIds) {
    var li = el('li', 'item' + (it.done ? ' done' : '') + (flashIds && flashIds.indexOf(it.id) >= 0 ? ' flash' : ''));
    li.dataset.id = it.id;
    var box = el('button', 'box', it.done ? '✓' : '');
    box.setAttribute('role', 'checkbox'); box.setAttribute('aria-checked', it.done ? 'true' : 'false'); box.setAttribute('aria-label', it.name);
    box.onclick = function () { toggle(it.id); };
    var main = el('div', 'main');
    var name = el('span', 'name', it.name); main.appendChild(name);
    if (it.qty) main.appendChild(el('span', 'qty', it.qty));
    if (it.by && S.listId) main.appendChild(el('span', 'by', T('addedBy', { n: it.by })));
    main.onclick = function () { toggle(it.id); };
    var edit = el('button', 'edit', '✎'); edit.setAttribute('aria-label', T('edit') + ' ' + it.name);
    edit.onclick = function () { openEdit(it.id); };
    li.appendChild(box); li.appendChild(main); li.appendChild(edit);
    return li;
  }

  function render(flashIds) {
    var all = active();
    var todo = all.filter(function (i) { return !i.done; });
    var done = all.filter(function (i) { return i.done; }).sort(function (a, b) { return b.updatedAt - a.updatedAt; });
    var list = $('list'); list.textContent = '';
    P.CATS.forEach(function (cat) {
      var g = todo.filter(function (i) { return (i.cat || 'other') === cat; }).sort(function (a, b) { return a.createdAt - b.createdAt; });
      if (!g.length) return;
      var sec = el('section', 'group'); sec.appendChild(el('h3', null, T('cat_' + cat)));
      var ul = el('ul', 'items'); g.forEach(function (i) { ul.appendChild(itemRow(i, flashIds)); });
      sec.appendChild(ul); list.appendChild(sec);
    });
    $('empty').hidden = all.length > 0;
    $('empty').textContent = todo.length || done.length ? '' : T('empty');
    $('remaining').textContent = todo.length ? T('remaining', { n: todo.length }) : (done.length ? T('allDone') : '');
    $('boughtBox').hidden = !done.length;
    $('boughtCount').textContent = done.length;
    var bl = $('boughtList'); bl.textContent = '';
    done.forEach(function (i) { bl.appendChild(itemRow(i)); });
    renderChips(all);
    $('title').textContent = listName || T('appName');
  }

  function renderChips(all) {
    var have = {}; all.forEach(function (i) { if (!i.done) have[i.name.toLowerCase()] = 1; });
    var f = Object.keys(freq).map(function (k) { return freq[k]; })
      .filter(function (x) { return x && x.name && !have[x.name.toLowerCase()]; })
      .sort(function (a, b) { return b.n - a.n || b.last - a.last; }).slice(0, 12);
    var box = $('chips'); box.textContent = '';
    f.forEach(function (x) {
      var b = el('button', 'chip', '+ ' + x.name); b.type = 'button';
      b.onclick = function () { addText(x.name); };
      box.appendChild(b);
    });
    $('chipsWrap').hidden = !f.length;
  }

  function applyTexts() {
    var info = I18N.info(S.lang);
    document.documentElement.lang = info.code;
    document.documentElement.dir = info.rtl ? 'rtl' : 'ltr';
    document.documentElement.classList.toggle('big', !!S.big);
    document.title = T('appName');
    $('input').placeholder = T('placeholder');
    $('btnAdd').textContent = T('add');
    $('micLabel').textContent = recognizing ? T('listening') : T('speak');
    $('btnRead').title = $('btnRead').ariaLabel = T('readAloud');
    $('btnSettings').title = $('btnSettings').ariaLabel = T('settings');
    $('chipsTitle').textContent = T('frequent');
    $('boughtTitle').textContent = T('bought');
    $('btnClear').textContent = T('clearBought');
    $('editTitle').textContent = T('edit'); $('lblName').textContent = T('name'); $('lblQty').textContent = T('qty'); $('lblCat').textContent = T('category');
    $('editDelete').textContent = T('del'); $('editCancel').textContent = T('cancel'); $('editSave').textContent = T('save');
    var sel = $('editCat'); sel.textContent = '';
    P.CATS.forEach(function (c) { var o = el('option', null, T('cat_' + c)); o.value = c; sel.appendChild(o); });
    $('setTitle').textContent = T('settings'); $('lblLang').textContent = T('language'); $('lblBig').textContent = T('bigText'); $('lblMe').textContent = T('myName');
    $('familyHint').textContent = T('familyHint'); $('btnCreate').textContent = T('createFamily'); $('lblJoin').textContent = T('join');
    $('btnJoin').textContent = T('joinBtn'); $('lblCode').textContent = T('joinCode') + ':'; $('btnInvite').textContent = T('invite'); $('btnLeave').textContent = T('leave');
    setStatus(lastStatus);
    render();
  }

  // ---------- toast ----------
  var toastTimer;
  function toast(text, undoFn) {
    $('toastText').textContent = text;
    var u = $('toastUndo');
    u.hidden = !undoFn; u.textContent = T('undo');
    u.onclick = function () { if (undoFn) undoFn(); $('toast').hidden = true; };
    $('toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { $('toast').hidden = true; }, undoFn ? 6000 : 3500);
  }

  // ---------- edit dialog ----------
  var editingId = null;
  function openEdit(id) {
    var it = items[id]; if (!it) return;
    editingId = id;
    $('editName').value = it.name; $('editQty').value = it.qty || ''; $('editCat').value = it.cat || 'other';
    $('dlgEdit').showModal();
  }
  $('editForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var it = items[editingId], name = $('editName').value.trim();
    if (it && name) put(Object.assign({}, it, { name: name, qty: $('editQty').value.trim(), cat: $('editCat').value }));
    $('dlgEdit').close(); render();
  });
  $('editCancel').onclick = function () { $('dlgEdit').close(); };
  $('editDelete').onclick = function () { $('dlgEdit').close(); remove(editingId); };

  // ---------- adding ----------
  $('addForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('input').value.trim();
    if (!v) { $('input').focus(); return; }
    if (addText(v).length) $('input').value = '';
  });
  $('btnClear').onclick = clearBought;

  // ---------- voice input ----------
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var rec = null, recognizing = false, pressStart = 0, gotFinal = false;
  function startVoice() {
    if (!SR) { toast(T('noVoice')); $('input').focus(); return; }
    if (recognizing) { stopVoice(); return; }
    rec = new SR();
    rec.lang = I18N.info(S.lang).speech;
    rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
    gotFinal = false;
    rec.onstart = function () { recognizing = true; $('btnMic').classList.add('on'); $('btnMic').setAttribute('aria-pressed', 'true'); $('micLabel').textContent = T('listening'); };
    rec.onresult = function (ev) {
      var interim = '', fin = '';
      for (var i = ev.resultIndex; i < ev.results.length; i++) {
        if (ev.results[i].isFinal) fin += ev.results[i][0].transcript; else interim += ev.results[i][0].transcript;
      }
      if (interim) $('input').value = interim;
      if (fin) { gotFinal = true; $('input').value = ''; addText(fin); }
    };
    rec.onerror = function (ev) {
      if (ev.error === 'no-speech' || ev.error === 'aborted') toast(T('voiceError'));
      else { toast(T('noVoice')); $('input').focus(); }
    };
    rec.onend = function () {
      recognizing = false; $('btnMic').classList.remove('on'); $('btnMic').setAttribute('aria-pressed', 'false'); $('micLabel').textContent = T('speak');
      // if speech was cut off before a final result, keep what we heard
      var left = $('input').value.trim();
      if (!gotFinal && left) { $('input').value = ''; addText(left); }
    };
    try { rec.start(); } catch (e) { toast(T('noVoice')); }
  }
  function stopVoice() { if (rec && recognizing) rec.stop(); }
  // tap = listen until a pause; hold = listen while held
  $('btnMic').addEventListener('pointerdown', function (e) { e.preventDefault(); pressStart = Date.now(); startVoice(); });
  $('btnMic').addEventListener('pointerup', function () { if (Date.now() - pressStart > 700) stopVoice(); });
  $('btnMic').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); startVoice(); } });

  // ---------- read aloud ----------
  $('btnRead').onclick = function () {
    if (!window.speechSynthesis) return;
    var todo = active().filter(function (i) { return !i.done; });
    var text = todo.length ? T('remaining', { n: todo.length }) + '. ' + todo.map(function (i) { return (i.qty ? i.qty + ' ' : '') + i.name; }).join(sepFor())
      : T('allDone');
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = I18N.info(S.lang).speech; u.rate = 0.9;
    speechSynthesis.speak(u);
  };

  // ---------- sync ----------
  var es = null, flushing = false, retryTimer = null, lastStatus = 'local';
  function setStatus(s) {
    lastStatus = s;
    var box = $('status');
    box.className = 'status ' + (s === 'ok' ? 'ok' : s === 'off' ? 'off' : '');
    $('statusText').textContent = s === 'ok' ? T('synced') : s === 'off' ? T('offline') : T('localOnly');
  }
  function mergeRemote(list) {
    var changed = false;
    (list || []).forEach(function (r) {
      var l = items[r.id];
      if (!l || r.updatedAt > l.updatedAt) { items[r.id] = r; changed = true; }
    });
    if (changed) { saveItems(); render(); }
  }
  function connect() {
    if (es) { es.close(); es = null; }
    if (!S.listId) { setStatus('local'); return; }
    if (!window.EventSource) { setStatus('off'); return; }
    var url = apiUrl('/lists/' + encodeURIComponent(S.listId) + '/events') + (S.pw ? '?pw=' + encodeURIComponent(S.pw) : '');
    es = new EventSource(url);
    es.addEventListener('snapshot', function (ev) {
      var d = JSON.parse(ev.data);
      listName = d.name || ''; store('gl.name.' + scope(), listName);
      (d.freq || []).forEach(function (x) { var k = x.name.toLowerCase(); if (!freq[k] || freq[k].n < x.n) freq[k] = x; });
      saveFreq();
      mergeRemote(d.items);
      setStatus('ok'); flush(); render();
    });
    es.addEventListener('items', function (ev) {
      var d = JSON.parse(ev.data);
      if (d.from !== clientId) d.items.forEach(function (i) { if (!i.deleted) { var k = i.name.toLowerCase(); if (!freq[k]) freq[k] = { name: i.name, cat: i.cat, n: 1, last: i.updatedAt }; } });
      mergeRemote(d.items);
    });
    es.addEventListener('name', function (ev) { listName = JSON.parse(ev.data).name || ''; render(); });
    es.onopen = function () { setStatus('ok'); flush(); };
    es.onerror = function () { setStatus('off'); };
  }
  function flush() {
    if (!S.listId || flushing || !queue.length) return;
    flushing = true;
    var batch = queue.slice(0, 200);
    fetch(apiUrl('/lists/' + encodeURIComponent(S.listId) + '/ops'), { method: 'POST', headers: headers(), body: JSON.stringify({ client: clientId, ops: batch }) })
      .then(function (r) {
        if (r.status === 401) { setStatus('off'); openSettings(); throw new Error('password'); }
        if (!r.ok) throw new Error('http ' + r.status);
        queue.splice(0, batch.length); saveQueue(); flushing = false;
        if (queue.length) flush();
      })
      .catch(function () {
        flushing = false; setStatus('off');
        clearTimeout(retryTimer); retryTimer = setTimeout(flush, 8000);
      });
  }
  window.addEventListener('online', function () { flush(); if (!es || es.readyState === 2) connect(); });

  // ---------- family list: create / join / invite / leave ----------
  function switchTo(listId) {
    S.listId = listId || ''; saveSettings();
    loadScope(); render(); connect(); refreshSettingsView();
  }
  function createFamily() {
    var ops = active().map(function (i) { return { item: i }; });
    fetch(apiUrl('/lists'), { method: 'POST', headers: headers(), body: JSON.stringify({ name: '', ops: ops }) })
      .then(function (r) { if (r.status === 401) throw new Error('password'); if (!r.ok) throw new Error('http'); return r.json(); })
      .then(function (d) {
        store('gl.items.' + d.id, {}); switchTo(d.id); mergeRemote(d.items);
        $('codeShow').textContent = d.id; invite();
      })
      .catch(function (e) { toast(e.message === 'password' ? 'Password · 密码' : T('offline')); });
  }
  function join(code) {
    code = String(code || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!code) return;
    fetch(apiUrl('/lists/' + code), { headers: headers() })
      .then(function (r) { if (r.status === 401) throw new Error('password'); if (!r.ok) throw new Error('http'); return r.json(); })
      .then(function (d) { switchTo(d.id); mergeRemote(d.items); toast(T('synced')); if ($('dlgSettings').open) $('dlgSettings').close(); })
      .catch(function (e) { toast(e.message === 'password' ? 'Password · 密码' : T('offline')); if (e.message === 'password') openSettings(); });
  }
  function inviteLink() { return (base() || location.origin) + location.pathname.replace(/index\.html$/, '') + '#join=' + S.listId; }
  function invite() {
    var link = inviteLink(), text = T('inviteText') + ' ' + link + '  (' + T('joinCode') + ': ' + S.listId + ')';
    if (navigator.share) navigator.share({ title: T('appName'), text: text }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast(T('copied')); }, function () { toast(link); });
    else toast(link);
  }
  $('btnCreate').onclick = createFamily;
  $('btnJoin').onclick = function () { join($('joinCode').value); };
  $('btnInvite').onclick = invite;
  $('btnLeave').onclick = function () { if (confirm(T('leaveConfirm'))) switchTo(''); };

  // ---------- settings dialog ----------
  function refreshSettingsView() {
    $('familyLocal').hidden = !!S.listId; $('familyShared').hidden = !S.listId;
    $('codeShow').textContent = S.listId;
  }
  function openSettings() {
    var sel = $('setLang'); sel.textContent = '';
    I18N.LANGS.forEach(function (l) { var o = el('option', null, l[1]); o.value = l[0]; sel.appendChild(o); });
    sel.value = I18N.pick(S.lang);
    $('setBig').checked = !!S.big; $('setMe').value = S.me || ''; $('setServer').value = S.server || ''; $('setPw').value = S.pw || '';
    refreshSettingsView();
    if (!$('dlgSettings').open) $('dlgSettings').showModal();
  }
  $('btnSettings').onclick = openSettings;
  $('setLang').onchange = function () { S.lang = this.value; saveSettings(); applyTexts(); };
  $('setBig').onchange = function () { S.big = this.checked; saveSettings(); applyTexts(); };
  $('setForm').addEventListener('submit', function () {
    var oldServer = S.server, oldPw = S.pw;
    S.me = $('setMe').value.trim(); S.server = $('setServer').value.trim(); S.pw = $('setPw').value;
    saveSettings();
    if (S.server !== oldServer || S.pw !== oldPw) connect();
    flush(); render();
  });

  // ---------- start ----------
  loadScope();
  applyTexts();
  connect();
  var m = location.hash.match(/join=([a-z0-9]{6,32})/i);
  if (m) { history.replaceState(null, '', location.pathname); if (m[1].toLowerCase() !== S.listId) join(m[1]); }
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () {});
  window.__grocery = { addText: addText, items: function () { return items; }, queue: function () { return queue; }, settings: S, join: join, createFamily: createFamily };
})();
