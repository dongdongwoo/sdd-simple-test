// DOM 연결은 이 파일에서만 한다. 화면은 web/views/ 의 함수가 HTML 문자열로 만들어 돌려준다.
import { esc } from './lib/format.js';
import { SAMPLE } from './data/sample.js';

export const MENU = [
  { key: 'overview', label: 'Overview' },
  { key: 'markets', label: 'Markets' },
  { key: 'settings', label: 'Settings' },
];

// 메뉴 key → 화면 함수(data) => HTML 문자열. 아직 만든 화면이 없다.
const VIEWS = {};

function currentKey() {
  const key = location.hash.replace(/^#/, '');
  return MENU.some((m) => m.key === key) ? key : MENU[0].key;
}

function renderNav(key) {
  document.getElementById('nav').innerHTML = MENU.map(
    (m) => `<a href="#${m.key}"${m.key === key ? ' aria-current="page"' : ''}>${esc(m.label)}</a>`,
  ).join('');
}

function renderView(key) {
  const view = document.getElementById('view');
  const item = MENU.find((m) => m.key === key);
  if (VIEWS[key]) {
    view.innerHTML = VIEWS[key](SAMPLE);
    return;
  }
  view.innerHTML = `<header class="page-head"><h1>${esc(item.label)}</h1></header><p class="empty">Not built yet.</p>`;
}

function render() {
  const key = currentKey();
  renderNav(key);
  renderView(key);
}

window.addEventListener('hashchange', render);
render();
