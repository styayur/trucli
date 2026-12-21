import { browser } from 'wxt/browser';
import { carsiUrl, identify, official, parseNative, targetUrl, unknownStatus, webvpnHelper } from './access';

export const HOST_NAME = 'cn.edu.whut.trucli';
export async function currentPage() {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  return { url: tab?.url, title: tab?.title };
}
export async function openWebvpn(raw?: string) {
  const path = raw ? webvpnHelper(raw) : null;
  await browser.tabs.create({ url: path ? browser.runtime.getURL('/webvpn.html') + path.substring('/webvpn.html'.length) : official.webvpn });
}
export async function openCarsi(raw?: string) {
  const resource = identify(raw);
  await browser.tabs.create({ url: resource ? carsiUrl(resource) : official.carsi });
}
export async function copyTarget(raw: string) {
  const target = targetUrl(raw);
  if (!target) throw new Error('无效地址');
  if (!await browser.permissions.request({ permissions: ['clipboardWrite'] })) throw new Error('未授予复制权限；可以手动选择地址复制。');
  try { await navigator.clipboard.writeText(target); }
  catch { throw new Error('复制失败，请手动选择地址复制。'); }
}
export async function refreshNetwork() {
  if (!await browser.permissions.request({ permissions: ['nativeMessaging'] })) return unknownStatus('permission_denied');
  try {
    const result: unknown = await browser.runtime.sendNativeMessage(HOST_NAME, { schemaVersion: 1, type: 'status' });
    return parseNative(result);
  } catch { return unknownStatus('host_unavailable'); }
}
