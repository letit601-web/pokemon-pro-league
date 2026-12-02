import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {File} from 'node:buffer';

const helperSource = fs.readFileSync('assets/js/file-download.js', 'utf8');
const appSource = fs.readFileSync('assets/js/app.js', 'utf8');
const exportSource = appSource.slice(appSource.indexOf('function exportSave(){'), appSource.indexOf('\nfunction importSave('));

function downloadHarness(navigator = {}, withFile = true) {
  const events = [], timers = [];
  const body = {
    appendChild(link) { link.parentNode = this; events.push(['append', link]); },
    removeChild(link) { assert.equal(link.parentNode, this); link.parentNode = null; events.push(['remove', link]); },
  };
  const document = { body, createElement(tag) {
    assert.equal(tag, 'a');
    return {style: {}, parentNode: null, click() { events.push(['click', this, !!this.parentNode]); }};
  }};
  const window = {
    navigator,
    File: withFile ? File : undefined,
    URL: {
      createObjectURL(blob) { events.push(['create', blob]); return 'blob:test-save'; },
      revokeObjectURL(url) { events.push(['revoke', url]); },
    },
    setTimeout(fn, ms) { timers.push({fn, ms}); },
  };
  vm.runInNewContext(helperSource, {window, document});
  return {save: window.PPL_SAVE_FILE, events, timers};
}

const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile';
const sample = () => new Blob(['{"season":3}'], {type: 'application/json'});

function assertDownload(h, blob, name) {
  assert.deepEqual(h.events.map(e => e[0]), ['create', 'append', 'click', 'remove']);
  assert.equal(h.events[0][1], blob);
  const link = h.events[2][1];
  assert.equal(h.events[2][2], true, 'anchor must be attached when clicked');
  assert.equal(link.href, 'blob:test-save');
  assert.equal(link.download, name);
  assert.equal(link.parentNode, null);
  assert.equal(h.timers.length, 1);
  assert.equal(h.timers[0].ms, 60000);
  h.timers[0].fn();
  assert.deepEqual(h.events.at(-1), ['revoke', 'blob:test-save']);
}

test('desktop uses an ordinary download, with a delayed blob URL cleanup', async () => {
  let shareCalled = false;
  const h = downloadHarness({userAgent: 'Desktop', canShare() { return true; }, share() { shareCalled = true; }});
  const blob = sample();
  assert.equal(await h.save(blob, 'league.json'), 'downloaded');
  assert.equal(shareCalled, false);
  assertDownload(h, blob, 'league.json');
});

test('iPhone shares the actual JSON File synchronously inside the initiating action', async () => {
  let checked, shared;
  const h = downloadHarness({
    userAgent: iphone,
    canShare(data) { checked = data.files[0]; return true; },
    share(data) { shared = data; return Promise.resolve(); },
  });
  const promise = h.save(sample(), 'league.json');
  assert.ok(shared, 'share must be invoked before the call returns, not after an asynchronous fetch');
  assert.equal(shared.files[0], checked);
  assert.equal(shared.title, 'league.json');
  assert.equal(checked.name, 'league.json');
  assert.equal(checked.type, 'application/json');
  assert.equal(await checked.text(), '{"season":3}');
  assert.equal(await promise, 'shared');
  assert.equal(h.events.length, 0);
});

test('iPad desktop-style user agent with touch points also uses file sharing', async () => {
  let called = false;
  const h = downloadHarness({userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)', maxTouchPoints: 5,
    canShare: () => true, share() { called = true; return Promise.resolve(); }});
  assert.equal(await h.save(sample(), 'league.json'), 'shared');
  assert.equal(called, true);
});

test('unsupported file sharing and unavailable File fall back to download', async () => {
  for (const h of [
    downloadHarness({userAgent: iphone, canShare: () => false, share() { throw Error('must not share'); }}),
    downloadHarness({userAgent: iphone}),
    downloadHarness({userAgent: iphone, canShare: () => true, share() { throw Error('must not share'); }}, false),
  ]) {
    const blob = sample();
    assert.equal(await h.save(blob, 'league.json'), 'downloaded');
    assertDownload(h, blob, 'league.json');
  }
});

test('cancelled share does not unexpectedly start a download', async () => {
  const cancelled = Object.assign(new Error('cancelled'), {name: 'AbortError'});
  for (const share of [() => Promise.reject(cancelled), () => { throw cancelled; }]) {
    const h = downloadHarness({userAgent: iphone, canShare: () => true, share});
    assert.equal(await h.save(sample(), 'league.json'), 'cancelled');
    assert.equal(h.events.length, 0);
    assert.equal(h.timers.length, 0);
  }
});

test('share capability errors and non-cancellation failures fall back to download', async () => {
  for (const navigator of [
    {userAgent: iphone, canShare() { throw Error('blocked'); }, share() {}},
    {userAgent: iphone, canShare: () => true, share() { throw Error('blocked'); }},
    {userAgent: iphone, canShare: () => true, share: () => Promise.reject(new Error('blocked'))},
  ]) {
    const h = downloadHarness(navigator), blob = sample();
    assert.equal(await h.save(blob, 'league.json'), 'downloaded');
    assertDownload(h, blob, 'league.json');
  }
});

function appExportHarness({saved, stored = '{"season":2}', pack, read} = {}) {
  const exports = [], alerts = [], calls = [];
  const state = {season: 7};
  const context = {
    state, SAVE_KEY: 'save', Blob,
    save(force) { calls.push(['save', force]); return saved; },
    localStorage: {getItem(key) { calls.push(['read', key]); return read ? read() : stored; }},
    SAVEZ: {pack(value) { calls.push(['pack', value]); return pack ? pack(value) : JSON.stringify(value); }},
    window: {PPL_SAVE_FILE(blob, name) { exports.push({blob, name}); }},
    alert(message) { alerts.push(message); }, console: {warn() {}, error() {}},
  };
  assert.ok(exportSource.startsWith('function exportSave(){'));
  vm.runInNewContext(exportSource, context);
  context.exportSave();
  return {exports, alerts, calls};
}

test('league export uses the newly saved packed data when local storage succeeds', async () => {
  const h = appExportHarness({saved: true, stored: '{"season":7,"packed":true}'});
  assert.equal(await h.exports[0].blob.text(), '{"season":7,"packed":true}');
  assert.equal(h.exports[0].name, 'pokemon_pro_league_season7.json');
  assert.deepEqual(h.calls.map(c => c[0]), ['save', 'read']);
  assert.equal(h.calls[0][1], true);
});

test('storage quota failure exports the current state, not the stale previous save', async () => {
  const h = appExportHarness({saved: false, stored: '{"season":2}'});
  assert.equal(await h.exports[0].blob.text(), '{"season":7}');
  assert.deepEqual(h.calls.map(c => c[0]), ['save', 'pack']);
  assert.equal(h.alerts.length, 0);
});

test('failed storage read falls back to current state; failed serialization is reported', async () => {
  const retry = appExportHarness({saved: true, read() { throw Error('read failed'); }});
  assert.equal(await retry.exports[0].blob.text(), '{"season":7}');
  const failure = appExportHarness({saved: false, pack() { throw Error('pack failed'); }});
  assert.equal(failure.exports.length, 0);
  assert.match(failure.alerts[0], /내보내지 못했습니다/);
});

test('viewport permits user zoom and mobile assets are cache-versioned together', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const version = JSON.parse(fs.readFileSync('package.json', 'utf8')).version;
  const viewport = html.match(/<meta name="viewport" content="([^"]+)"/)[1];
  assert.match(viewport, /viewport-fit=cover/);
  assert.doesNotMatch(viewport, /maximum-scale|user-scalable\s*=\s*no/i);
  for (const file of ['assets/css/app.css', 'assets/js/app.js', 'assets/js/mobile-nav.js', 'assets/js/file-download.js']) {
    assert.ok(html.includes(`./${file}?v=${version}`), `${file} must use the current version`);
  }
  assert.ok(html.indexOf('./assets/js/file-download.js') < html.indexOf('./assets/js/app.js'));
  assert.match(html, /id="topSave"[^>]+onclick="save\(true\)"[^>]+aria-label="수동 저장"/);
  assert.match(html, /id="topExport"[^>]+onclick="exportSave\(\)"[^>]+aria-label="저장 파일 내보내기"/);
  assert.match(html, /id="topImport"[^>]+onclick="\$\('impFile'\)\.click\(\)"[^>]+aria-label="저장 파일 가져오기"/);
});

function appImportHarness({text = '{"valid":true,"season":9}', accept = true, failWrite = false,
  saveOk = true, noPersist = false, noSession = false, current = null} = {}) {
  const source = appSource.match(/^function importSave\(ev\)\{[\s\S]*?^\}/m)?.[0];
  assert.ok(source, 'import function must be present');
  const old = '{"valid":true,"season":2}', store = new Map([['save', old]]), session = new Map(), alerts = [];
  const localStorage = {
    getItem(key) { return store.get(key) || null; },
    setItem(key, value) { if (failWrite) throw Error('quota'); store.set(key, value); },
    removeItem(key) { store.delete(key); },
  };
  const sessionStorage = {
    getItem(key) { return session.get(key) || null; },
    setItem(key, value) { if (noSession) throw Error('disabled'); session.set(key, value); },
    removeItem(key) { session.delete(key); },
  };
  const window = {localStorage, sessionStorage, __noPersist: noPersist};
  let reloads = 0, saves = 0;
  const context = {
    window, localStorage, IMPORT_MARKER: 'import-pending', SAVE_KEY: 'save', SAVE_BACKUP_KEY: 'backup',
    validSaveShape(data) { return data.valid === true; },
    save(force) { saves++; assert.equal(force, true); if (current && saveOk) store.set('save', current); return saveOk; },
    confirm() { return accept; }, alert(message) { alerts.push(message); }, console: {error() {}},
    location: {reload() {
      reloads++;
      /* Model a pagehide save of the old in-memory state if the guard is missing. */
      if (!window.__pplImportReload) store.set('save', old);
    }},
  };
  vm.runInNewContext(source, context);
  const target = {files: [{text: () => Promise.resolve(text)}], value: 'selected'};
  return {context, target, store, session, alerts, old, window, get reloads() { return reloads; }, get saves() { return saves; }};
}

test('import backs up the actual current state and protects the new file from exit saving', async () => {
  const current = '{"valid":true,"season":3}';
  const h = appImportHarness({current});
  await h.context.importSave({target: h.target});
  assert.equal(h.saves, 1);
  assert.equal(h.reloads, 1);
  assert.equal(h.window.__pplImportReload, true);
  assert.equal(h.session.get('import-pending'), '1');
  assert.equal(JSON.parse(h.store.get('save')).season, 9);
  assert.equal(h.store.get('backup'), current, 'manual-save-off progress is backed up before importing');
  assert.equal(h.target.value, '');
  assert.equal(h.alerts.length, 0);
});

test('cancelled or invalid imports leave the current save and exit saving unchanged', async () => {
  const cancelled = appImportHarness({accept: false});
  await cancelled.context.importSave({target: cancelled.target});
  assert.equal(cancelled.store.get('save'), cancelled.old);
  assert.equal(cancelled.reloads, 0);
  assert.equal(cancelled.saves, 0);
  assert.notEqual(cancelled.window.__pplImportReload, true);
  assert.equal(cancelled.target.value, '');
  const invalid = appImportHarness({text: '{"valid":false}'});
  await invalid.context.importSave({target: invalid.target});
  assert.equal(invalid.store.get('save'), invalid.old);
  assert.equal(invalid.reloads, 0);
  assert.match(invalid.alerts[0], /올바른 리그 세이브 파일이 아닙니다/);
});

test('a failed import write clears the reload guard and reports a storage problem', async () => {
  const h = appImportHarness({failWrite: true});
  await h.context.importSave({target: h.target});
  assert.equal(h.store.get('save'), h.old);
  assert.equal(h.reloads, 0);
  assert.equal(h.window.__pplImportReload, false);
  assert.equal(h.session.has('import-pending'), false);
  assert.match(h.alerts[0], /저장 공간/);
  assert.equal(h.target.value, '');
});

test('failed pre-import backup or nonpersistent storage cannot erase the running league', async () => {
  for (const options of [{saveOk: false}, {noPersist: true}]) {
    const h = appImportHarness(options);
    await h.context.importSave({target: h.target});
    assert.equal(h.store.get('save'), h.old);
    assert.equal(h.reloads, 0);
    assert.notEqual(h.window.__pplImportReload, true);
    assert.match(h.alerts[0], /저장/);
  }
});

test('import marker falls back to local storage when session storage is unavailable', async () => {
  const h = appImportHarness({noSession: true});
  await h.context.importSave({target: h.target});
  assert.equal(h.reloads, 1);
  assert.equal(h.store.get('import-pending'), '1');
});

test('import startup keeps the prior backup until initialization finishes', () => {
  const setupSource = appSource.slice(appSource.indexOf('const IMPORT_MARKER='), appSource.indexOf('const AUTO_SAVE_KEY='));
  const saveSource = appSource.match(/^function save\(force=false\)\{.*\}$/m)?.[0];
  assert.ok(setupSource && saveSource);
  const values = new Map([['pokemon_pro_league_import_pending', '1'], ['save', '{"season":9}'], ['backup', '{"season":3}']]);
  const storage = {getItem: k => values.get(k) || null, setItem: (k, v) => values.set(k, v), removeItem: k => values.delete(k)};
  let ready;
  const context = {window: {sessionStorage: storage}, localStorage: storage,
    document: {readyState: 'loading', addEventListener(type, fn) { assert.equal(type, 'DOMContentLoaded'); ready = fn; }},
    SAVE_KEY: 'save', SAVE_BACKUP_KEY: 'backup', autoSaveEnabled: true,
    state: {season: 9, normalized: true}, SAVEZ: {pack: s => JSON.stringify(s)},
    validSaveShape: () => true, $: () => ({textContent: ''}), console,
  };
  vm.runInNewContext(setupSource + '\n' + saveSource + '\n' +
    'globalThis.testSave=save; globalThis.setState=s=>{state=s};', context);
  assert.equal(values.has('pokemon_pro_league_import_pending'), false);
  assert.equal(context.testSave(true), true);
  assert.equal(values.get('backup'), '{"season":3}');
  ready();
  context.setState({season: 10});
  assert.equal(context.testSave(true), true);
  assert.equal(values.get('backup'), '{"season":9,"normalized":true}');
  context.window.__pplImportReload = true;
  context.setState({season: 11});
  assert.equal(context.testSave(true), false);
  assert.equal(JSON.parse(values.get('save')).season, 10);
});
