import { test, expect, chromium, type BrowserContext, type Worker } from '@playwright/test';
import path from 'node:path';
import fs from 'node:fs/promises';
import os from 'node:os';
import { registerMenus } from '../core/menus';
import { carsiUrl, identify } from '../core/access';

let context: BrowserContext;
let worker: Worker;
let extensionId: string;
let userData: string;
const extensionPath = path.resolve('.output/chrome-mv3');
async function launch() {
  context = await chromium.launchPersistentContext(userData, {
    channel: 'chromium', headless: true,
    args: [`--disable-extensions-except=${extensionPath}`, `--load-extension=${extensionPath}`],
  });
  await context.route(/^https?:\/\//, route => route.fulfill({ contentType: 'text/html', body: '<html lang="en"><title>Simulated resource</title><body><a href="https://lib.whut.edu.cn/mock">Campus resource</a></body></html>' }));
  worker = context.serviceWorkers()[0] ?? await context.waitForEvent('serviceworker');
  extensionId = new URL(worker.url()).hostname;
}
async function popup(url: string, permission = false, nativeResult?: object) {
  const page = await context.newPage();
  await page.addInitScript(({ url, permission, nativeResult }) => {
    const api = (globalThis as unknown as { chrome: {
      tabs: { query: unknown; create: (options: { url: string }) => Promise<unknown> }; permissions: { request: unknown }; runtime: { sendNativeMessage: unknown };
    } }).chrome;
    api.tabs.query = async () => [{ url, title: '模拟资源页面' }];
    const targets: string[] = [];
    (globalThis as unknown as { openedTargets: string[] }).openedTargets = targets;
    const create = api.tabs.create.bind(api.tabs);
    api.tabs.create = async options => {
      targets.push(options.url);
      return create({ url: /^https?:/u.test(options.url) ? 'about:blank' : options.url });
    };
    api.permissions.request = async () => permission;
    if (nativeResult) api.runtime.sendNativeMessage = async () => nativeResult;
  }, { url, permission, nativeResult });
  await page.goto(`chrome-extension://${extensionId}/popup.html`);
  return page;
}
test.beforeAll(async () => {
  userData = await fs.mkdtemp(path.join(os.tmpdir(), 'trucli-e2e-'));
  await launch();
});
test.afterAll(async () => { await context?.close(); await fs.rm(userData, { recursive: true, force: true }); });

test('popup identifies resources, stays compact, and requests official CARSI shortcut', async () => {
  const page = await popup('https://www.sciencedirect.com/science/article/pii/mock');
  await expect(page.getByRole('heading', { name: 'Elsevier / ScienceDirect' })).toBeVisible();
  await expect(page.locator('.popup')).toHaveCSS('width', '340px');
  await expect(page.locator('.recommendation')).toContainText('CARSI');
  const opened = context.waitForEvent('page');
  await page.getByRole('button', { name: '智能访问' }).click();
  const destination = await opened;
  await expect.poll(() => page.evaluate(() => (globalThis as unknown as { openedTargets: string[] }).openedTargets.at(-1))).toContain('https://auth.elsevier.com/ShibAuth/institutionLogin?entityID=');
  await page.locator('.popup').screenshot({ path: test.info().outputPath('popup.png') });
  await page.getByRole('button', { name: '信息中心' }).click();
  await expect(page.getByRole('heading', { name: '信息中心' })).toBeVisible();
  await page.screenshot({ path: test.info().outputPath('information.png'), fullPage: true });
  await destination.close(); await page.close();
});
test('WebVPN helper preserves complete target and supports refused clipboard permission', async () => {
  const target = 'https://lib.whut.edu.cn/search?q=mock%20paper#p=2';
  const page = await popup(target);
  const opened = context.waitForEvent('page');
  await page.getByRole('button', { name: '智能访问' }).click();
  const helper = await opened;
  await expect(helper.getByLabel('目标 URL')).toHaveValue(target);
  await helper.evaluate(() => {
    const api = (globalThis as unknown as { chrome: { permissions: { request: unknown }; tabs: { create: (options: { url: string }) => Promise<unknown> } } }).chrome;
    api.permissions.request = async () => false;
    const targets: string[] = [];
    (globalThis as unknown as { openedTargets: string[] }).openedTargets = targets;
    const create = api.tabs.create.bind(api.tabs);
    api.tabs.create = async options => { targets.push(options.url); return create({ url: 'about:blank' }); };
  });
  await helper.getByRole('button', { name: '复制 URL' }).click();
  await expect(helper.getByRole('status')).toContainText('未授予复制权限');
  const official = context.waitForEvent('page');
  await helper.getByRole('button', { name: '打开官方 WebVPN' }).click();
  const gateway = await official;
  await expect.poll(() => helper.evaluate(() => (globalThis as unknown as { openedTargets: string[] }).openedTargets.at(-1))).toBe('https://webvpn.whut.edu.cn/');
  await gateway.close(); await helper.close(); await page.close();
});
test('WebVPN copy preserves the complete target and reports clipboard failure', async () => {
  const target = 'https://lib.whut.edu.cn/search?q=mock%20paper#p=2';
  const page = await context.newPage();
  await page.goto(`chrome-extension://${extensionId}/webvpn.html#${encodeURIComponent(target)}`);
  await page.evaluate(() => {
    const api = (globalThis as unknown as { chrome: { permissions: { request: unknown } } }).chrome;
    api.permissions.request = async () => true;
    navigator.clipboard.writeText = async text => { (globalThis as unknown as { copied: string }).copied = text; };
  });
  await page.getByRole('button', { name: '复制 URL' }).click();
  await expect(page.getByRole('status')).toContainText('已复制');
  expect(await page.evaluate(() => (globalThis as unknown as { copied: string }).copied)).toBe(target);
  await page.evaluate(() => { navigator.clipboard.writeText = async () => { throw new Error('Refused'); }; });
  await page.getByRole('button', { name: '复制 URL' }).click();
  await expect(page.getByRole('status')).toContainText('手动');
  await page.close();
});
test('unknown sites never claim CARSI support and invalid helpers cannot copy', async () => {
  const page = await popup('https://cnki.net.evil.invalid');
  await expect(page.getByRole('button', { name: '智能访问' })).toBeDisabled();
  await expect(page.locator('.recommendation')).toContainText('不宣称');
  await page.goto(`chrome-extension://${extensionId}/webvpn.html#javascript%3Aalert(1)`);
  await expect(page.getByRole('button', { name: '复制 URL' })).toBeDisabled();
  await page.close();
});
test('native missing and permission refusal do not break other features', async () => {
  for (const permission of [true, false]) {
    const page = await popup('https://www.cnki.net/', permission);
    await page.getByRole('button', { name: '信息中心' }).click();
    await page.getByRole('button', { name: '同意并刷新本机状态' }).click();
    await expect(page.locator('.information')).toContainText(permission ? 'host_unavailable' : 'permission_denied');
    await page.getByRole('button', { name: '返回首页' }).click();
    await expect(page.getByRole('button', { name: '智能访问' })).toBeEnabled();
    await expect(page.locator('.recommendation')).toContainText('CARSI');
    await page.close();
  }
});
test('positive native evidence produces direct suggestion but never authenticated claim', async () => {
  const page = await popup('https://www.cnki.net/', true, { schemaVersion: 1, provider: 'wutnet', state: 'online', trustedNetwork: true, observedAt: '2026-12-21T10:00:00Z', reasonCode: 'campus_confirmed' });
  await page.getByRole('button', { name: '信息中心' }).click();
  await page.getByRole('button', { name: '同意并刷新本机状态' }).click();
  await expect(page.locator('.information')).toContainText('campus_confirmed');
  await page.getByRole('button', { name: '返回首页' }).click();
  await expect(page.locator('.recommendation')).toContainText('直接访问');
  await expect(page.locator('.recommendation')).toContainText('未验证可达');
  await page.close();
});
test('registered right-click callback with simulated Chrome events opens correct real pages', async () => {
  let click: (info: { menuItemId: string; linkUrl?: string; pageUrl?: string }) => void = () => { throw new Error('Not registered'); };
  let install = () => {};
  const menus: { id: string; documentUrlPatterns?: string[] }[] = [];
  let carsiNavigation = Promise.resolve();
  registerMenus({ runtime: { onInstalled: { addListener: fn => { install = fn; } } }, contextMenus: {
    removeAll: async () => {}, create: options => menus.push(options), onClicked: { addListener: fn => { click = fn; } },
  } }, async target => {
    const page = await context.newPage(); await page.goto(`chrome-extension://${extensionId}/webvpn.html#${encodeURIComponent(target)}`);
  }, target => {
    carsiNavigation = context.newPage().then(async page => { await page.goto(carsiUrl(identify(target)!)); });
    return carsiNavigation;
  });
  install();
  await expect.poll(() => menus.length).toBe(2);
  expect(menus.find(menu => menu.id === 'carsi')?.documentUrlPatterns).toContain('https://*.cnki.net/*');
  let opened = context.waitForEvent('page');
  click({ menuItemId: 'webvpn', linkUrl: 'https://lib.whut.edu.cn/mock?q=1#p=2' });
  const helper = await opened;
  await expect(helper.getByLabel('目标 URL')).toHaveValue('https://lib.whut.edu.cn/mock?q=1#p=2'); await helper.close();
  opened = context.waitForEvent('page');
  click({ menuItemId: 'carsi', pageUrl: 'https://www.cnki.net/' });
  const carsi = await opened;
  await carsiNavigation;
  await expect.poll(() => carsi.url()).toBe('https://carsi.whut.edu.cn/'); await carsi.close();
  const count = context.pages().length;
  click({ menuItemId: 'carsi', pageUrl: 'https://cnki.net.evil.invalid/' });
  click({ menuItemId: 'webvpn', linkUrl: 'javascript:alert(1)' });
  expect(context.pages()).toHaveLength(count);
});
test('page navigation and browser restart preserve catalog and reset unverified network evidence', async () => {
  const page = await popup('https://www.cnki.net/');
  await expect(page.getByRole('heading', { name: '中国知网' })).toBeVisible();
  await page.close();
  await context.close(); await launch();
  const again = await popup('https://link.springer.com/article/mock');
  await expect(again.getByRole('heading', { name: 'SpringerLink / Springer eBooks' })).toBeVisible();
  await expect(again.locator('.network-label')).toContainText('未知');
  await again.close();
});
