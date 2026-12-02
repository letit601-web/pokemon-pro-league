import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync('assets/js/mobile-nav.js', 'utf8');
function eventTarget(target = {}) {
  const handlers = new Map();
  target.addEventListener = (type, fn) => handlers.set(type, [...(handlers.get(type) || []), fn]);
  target.fire = (type, event = {}) => (handlers.get(type) || []).forEach(fn => fn(event));
  return target;
}
function classList(...initial) {
  const values = new Set(initial);
  return {
    add: x => values.add(x), remove: x => values.delete(x), contains: x => values.has(x),
    toggle(x, force) {
      const on = force === undefined ? !values.has(x) : !!force;
      if (on) values.add(x); else values.delete(x);
      return on;
    },
  };
}
function navHarness(hash = '') {
  const tabs = eventTarget({classList: classList(), scrollTop: 0, getBoundingClientRect: () => ({top: 100, bottom: 300})});
  const bar = eventTarget({children: [], appendChild(el) { this.children.push(el); }});
  const back = eventTarget();
  const toast = {textContent: '', classList: classList()};
  const body = {classList: classList()};
  const document = eventTarget({body, activeElement: null, hidden: false});
  const keys = ['clubs', 'counsel', 'season', 'history', 'goat', 'records', 'legends', 'allstar', 'chistory', 'analysis', 'moves'];
  const labels = ['구단', '코치 상담소', '시즌 토너먼트', '리그 연혁', '🏆 GOAT 전당', '통합 기록실', '전설 아카이브', '레전드 올스타', '구단 역사', '코치 분석', '기술 도감 검색'];
  function element(tag = 'button') {
    const el = eventTarget({tagName: tag.toUpperCase(), dataset: {}, classList: classList(), attributes: {}, textContent: '',
      setAttribute(key, value) { this.attributes[key] = String(value); },
      removeAttribute(key) { delete this.attributes[key]; },
      getAttribute(key) { return this.attributes[key] ?? null; },
      focus() { document.activeElement = this; },
      closest(selector) { return selector === 'button' || selector === '.tab' ? this : null; },
    });
    Object.defineProperty(el, 'innerHTML', {set(value) {
      this.html = value;
      this.firstChild = {innerHTML: '', textContent: ''};
      this.lastChild = {textContent: ''};
    }});
    return el;
  }
  const buttons = keys.map((key, i) => {
    const b = element(); b.dataset.tab = key; b.textContent = labels[i];
    if (!i) b.classList.add('active');
    b.getBoundingClientRect = () => ({top: 100 + i * 58 - tabs.scrollTop, bottom: 150 + i * 58 - tabs.scrollTop});
    b.click = () => {
      buttons.forEach(x => x.classList.toggle('active', x === b));
      tabs.fire('click', {target: b});
    };
    return b;
  });
  tabs.querySelectorAll = selector => selector === '.tab' ? buttons : [];
  tabs.querySelector = selector => selector === '.tab.active' ? buttons.find(b => b.classList.contains('active')) : null;
  tabs.contains = el => buttons.includes(el);
  bar.querySelectorAll = selector => selector === '[data-go]' ? bar.children.filter(b => b.dataset.go) : [];
  document.querySelector = selector => ({'#navigation-tabs': tabs, '#appbar': bar, '#sheetBack': back, '#appToast': toast})[selector] || null;
  document.querySelectorAll = () => [];
  document.createElement = element;
  const visualViewport = eventTarget({height: 664, scale: 1});
  const window = eventTarget({innerWidth: 390, innerHeight: 664, visualViewport, scrollTo() {}});
  const replaced = [], history = {replaceState(_a, _b, h) { replaced.push(h); }};
  let saves = 0;
  const context = {window, document, history, location: {hash}, MutationObserver: class {observe() {}},
    save() { saves++; }, setTimeout(fn) { fn(); return 1; }, clearTimeout() {}};
  vm.runInNewContext(source, context);
  return {window, visualViewport, document, tabs, buttons, bar, back, history: replaced,
    more: bar.children.find(b => b.dataset.more), get saves() { return saves; }};
}
function tap(h, button) { h.bar.fire('click', {target: button}); }

test('mobile navigation exposes current item and accessible menu state', () => {
  const h = navHarness();
  assert.equal(h.bar.children.length, 5);
  assert.equal(h.more.getAttribute('aria-controls'), 'navigation-tabs');
  assert.equal(h.more.getAttribute('aria-expanded'), 'false');
  assert.equal(h.buttons[0].getAttribute('aria-current'), 'page');
  assert.equal(h.bar.children[0].getAttribute('aria-current'), 'page');
  assert.match(h.more.firstChild.innerHTML, /<svg/);
  tap(h, h.more);
  assert.equal(h.more.getAttribute('aria-expanded'), 'true');
  assert.equal(h.document.body.classList.contains('sheet-open'), true);
  assert.equal(h.document.activeElement, h.buttons[0]);
  h.document.fire('keydown', {key: 'Escape'});
  assert.equal(h.more.getAttribute('aria-expanded'), 'false');
  assert.equal(h.document.activeElement, h.more);
  assert.equal(h.document.body.classList.contains('sheet-open'), false);
});

test('more-menu selection closes the sheet, updates the hash and scrolls the active item into view', () => {
  const h = navHarness();
  tap(h, h.more);
  h.buttons[10].click();
  assert.equal(h.more.getAttribute('aria-expanded'), 'false');
  assert.equal(h.document.activeElement, h.more);
  assert.equal(h.history.at(-1), '#moves');
  assert.equal(h.buttons[10].getAttribute('aria-current'), 'page');
  assert.match(h.more.getAttribute('aria-label'), /기술 도감 검색/);
  tap(h, h.more);
  assert.equal(h.document.activeElement, h.buttons[10]);
  assert.ok(h.tabs.scrollTop > 0, 'landscape sheet can reveal a selected item below the fold');
  h.back.fire('click');
  assert.equal(h.more.getAttribute('aria-expanded'), 'false');
  assert.equal(h.document.activeElement, h.more);
});

test('main buttons select real tabs; desktop clicks and resizing do not focus the hidden mobile button', () => {
  const h = navHarness();
  tap(h, h.bar.children.find(b => b.dataset.go === 'season'));
  assert.equal(h.history.at(-1), '#season');
  assert.equal(h.buttons[2].getAttribute('aria-current'), 'page');
  tap(h, h.more);
  h.window.innerWidth = 1280;
  h.window.fire('resize');
  assert.equal(h.more.getAttribute('aria-expanded'), 'false');
  assert.equal(h.document.activeElement, h.buttons[2]);
  h.document.activeElement = h.buttons[5];
  h.buttons[5].click();
  assert.equal(h.document.activeElement, h.buttons[5]);
});

test('valid hash activates a tab and unknown hashes cannot break initialization', () => {
  const h = navHarness('#moves');
  assert.equal(h.buttons[10].getAttribute('aria-current'), 'page');
  assert.match(h.more.getAttribute('aria-label'), /기술 도감 검색/);
  const unknown = navHarness('#%22%5D%5Bdata-tab%3Dclubs');
  assert.equal(unknown.buttons[0].getAttribute('aria-current'), 'page');
});

test('bottom bar hides only for a visibly reduced text-keyboard viewport, not zoom or selects', () => {
  const h = navHarness();
  const input = {tagName: 'INPUT', type: 'search', isContentEditable: false};
  h.document.activeElement = input;
  h.visualViewport.height = 370;
  h.visualViewport.fire('resize');
  assert.equal(h.document.body.classList.contains('keyboard-open'), true);
  h.visualViewport.scale = 2;
  h.visualViewport.fire('resize');
  assert.equal(h.document.body.classList.contains('keyboard-open'), false);
  h.visualViewport.scale = 1;
  h.document.activeElement = {tagName: 'SELECT'};
  h.visualViewport.fire('resize');
  assert.equal(h.document.body.classList.contains('keyboard-open'), false);
  h.document.activeElement = input;
  h.visualViewport.height = 600;
  h.visualViewport.fire('resize');
  assert.equal(h.document.body.classList.contains('keyboard-open'), false);
  h.visualViewport.height = 370;
  h.document.fire('focusin');
  assert.equal(h.document.body.classList.contains('keyboard-open'), true);
  h.document.activeElement = h.document.body;
  h.document.fire('focusout');
  assert.equal(h.document.body.classList.contains('keyboard-open'), false);
});

test('page hiding keeps the existing save hook', () => {
  const h = navHarness();
  h.document.hidden = false;
  h.document.fire('visibilitychange');
  assert.equal(h.saves, 0);
  h.document.hidden = true;
  h.document.fire('visibilitychange');
  h.window.fire('pagehide');
  assert.equal(h.saves, 2);
  h.window.__pplImportReload = true;
  h.document.fire('visibilitychange');
  h.window.fire('pagehide');
  assert.equal(h.saves, 2, 'reload during import must not overwrite the imported data');
  h.window.__pplImportReload = false;
  h.window.fire('pagehide');
  assert.equal(h.saves, 3);
});
