import { identify, menuPatterns, targetUrl } from './access';

interface MenuInfo { menuItemId: string | number; linkUrl?: string; pageUrl?: string }
interface MenuApi {
  runtime: { onInstalled: { addListener: (callback: () => void) => void } };
  contextMenus: {
    removeAll: () => Promise<void>;
    create: (options: { id: string; title: string; contexts: ['link' | 'page', ...('link' | 'page')[]]; targetUrlPatterns?: string[]; documentUrlPatterns?: string[] }) => unknown;
    onClicked: { addListener: (callback: (info: MenuInfo) => void) => void };
  };
}
export function registerMenus(api: MenuApi, webvpn: (target: string) => Promise<void>, carsi: (target: string) => Promise<void>) {
  api.runtime.onInstalled.addListener(() => {
    void api.contextMenus.removeAll().then(() => {
      api.contextMenus.create({ id: 'webvpn', title: '通过 WebVPN 访问此链接', contexts: ['link'], targetUrlPatterns: ['http://*/*', 'https://*/*'] });
      api.contextMenus.create({ id: 'carsi', title: '通过 CARSI 访问此学术资源', contexts: ['page'], documentUrlPatterns: menuPatterns() });
    });
  });
  api.contextMenus.onClicked.addListener(info => {
    const target = targetUrl(info.linkUrl ?? info.pageUrl);
    if (!target) return;
    if (info.menuItemId === 'webvpn') void webvpn(target);
    if (info.menuItemId === 'carsi' && identify(target)) void carsi(target);
  });
}
