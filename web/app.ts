// DOM 연결은 이 파일에서만 한다. 화면은 web/views/ 의 함수가 HTML 문자열로 만들어 돌려준다.
import { esc } from './lib/format.ts';
import { SAMPLE } from './data/sample.ts';

export type Data = typeof SAMPLE;
export interface MenuItem {
  key: string;
  label: string;
}

export const MENU: MenuItem[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'markets', label: 'Markets' },
  { key: 'settings', label: 'Settings' },
];

// 메뉴 key → 화면 함수(data) => HTML 문자열. 아직 만든 화면이 없다.
const VIEWS: Record<string, (data: Data) => string> = {};

const HOME: MenuItem = MENU[0] ?? { key: '', label: '' };

function currentKey(): string {
  const key = location.hash.replace(/^#/, '');
  return MENU.some((m) => m.key === key) ? key : HOME.key;
}

function renderNav(key: string): void {
  el('nav').innerHTML = MENU.map(
    (m) => `<a href="#${m.key}"${m.key === key ? ' aria-current="page"' : ''}>${esc(m.label)}</a>`,
  ).join('');
}

function renderView(key: string): void {
  const view = el('view');
  const item = MENU.find((m) => m.key === key) ?? HOME;
  const fn = VIEWS[key];
  if (fn) {
    view.innerHTML = fn(SAMPLE);
    return;
  }
  view.innerHTML = `<header class="page-head"><h1>${esc(item.label)}</h1></header><p class="empty">Not built yet.</p>`;
}

function el(id: string): HTMLElement {
  const found = document.getElementById(id);
  if (!found) throw new Error(`#${id} 요소가 없다`);
  return found;
}

function render(): void {
  const key = currentKey();
  renderNav(key);
  renderView(key);
}

window.addEventListener('hashchange', render);
render();
