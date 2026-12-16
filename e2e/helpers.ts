// E2E 도우미: web/ 폴더를 로컬 서버로 띄우고 실제 Chrome으로 연다. 화면 코드는 `npm run build`가 web/dist/로 묶어 둔다.
// Chrome은 컴퓨터에 설치된 것을 쓴다. 다른 위치의 Chrome을 쓰려면 CHROME_PATH 환경변수에 실행 파일 경로를 넣는다.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Page, type LaunchOptions } from 'playwright-core';

const ROOT = fileURLToPath(new URL('../web/', import.meta.url));
const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };

export async function startServer(): Promise<{ url: string; close: () => Promise<void> }> {
  const server = http.createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname)).replace(/^([/\\])+/, '');
    try {
      const body = await readFile(join(ROOT, path || 'index.html'));
      res.writeHead(200, { 'content-type': TYPES[extname(path || 'index.html')] ?? 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end('not found');
    }
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  return { url: `http://127.0.0.1:${port}/`, close: () => new Promise<void>((resolve) => server.close(() => resolve())) };
}

function launchOptions(): LaunchOptions {
  const args = process.platform === 'linux' ? ['--no-sandbox'] : [];
  return process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH, args }
    : { channel: 'chrome', args };
}

// openApp({ hash, width, height, colorScheme }) -> { page, errors, close }
// errors에는 페이지의 콘솔 오류와 처리되지 않은 예외가 쌓인다.
export interface OpenOptions {
  hash?: string;
  width?: number;
  height?: number;
  colorScheme?: 'light' | 'dark';
}

export interface App {
  page: Page;
  errors: string[];
  close: () => Promise<void>;
}

export async function openApp({ hash = '', width = 1280, height = 800, colorScheme = 'light' }: OpenOptions = {}): Promise<App> {
  const server = await startServer();
  const browser = await chromium.launch(launchOptions());
  const context = await browser.newContext({ viewport: { width, height }, colorScheme });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(server.url + (hash ? `#${hash}` : ''));
  await page.waitForSelector('#view');
  return {
    page,
    errors,
    close: async () => { await browser.close(); await server.close(); },
  };
}
