import data from '../catalog/resources.json';
import policy from '../catalog/policy.json';

export type AccessMethod = 'direct' | 'webvpn' | 'carsi' | 'atrust' | 'none';
export interface Resource {
  id: string;
  displayName: string;
  domains: string[];
  accessMethods: AccessMethod[];
  officialUrl: string;
  carsiLaunchUrl: string | null;
  sourceUrl: string;
  lastVerified: string;
  status: 'official-listed';
}
export interface NetworkStatus {
  schemaVersion: 1;
  provider: 'wutnet';
  state: 'online' | 'offline' | 'unknown';
  trustedNetwork: boolean | null;
  observedAt: string | null;
  reasonCode: string;
}
export const catalog = data.resources as Resource[];
export const official = policy.official;
export const unknownStatus = (reasonCode = 'not_queried'): NetworkStatus => ({
  schemaVersion: 1, provider: 'wutnet', state: 'unknown', trustedNetwork: null,
  observedAt: null, reasonCode,
});
export function targetUrl(raw: string | undefined): string | null {
  if (!raw || raw.length > 8192 || [...raw].some(char => char.charCodeAt(0) <= 32 || char.charCodeAt(0) === 127)) return null;
  try {
    const url = new URL(raw);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || !url.hostname) return null;
    return url.href;
  } catch { return null; }
}
export function matchesDomain(host: string, domain: string): boolean {
  const normalized = host.toLowerCase().replace(/\.$/u, '');
  return normalized === domain || normalized.endsWith(`.${domain}`);
}
export function identify(raw: string | undefined): Resource | null {
  const url = targetUrl(raw);
  if (!url) return null;
  const host = new URL(url).hostname;
  return catalog.find(resource => resource.domains.some(domain => matchesDomain(host, domain))) ?? null;
}
export function recommend(raw: string | undefined, status: NetworkStatus, intent: 'web' | 'administration' = 'web') {
  if (intent === 'administration' || policy.administrationSchemes.some(scheme => (raw ?? '').toLowerCase().startsWith(scheme))) {
    return { method: 'atrust' as AccessMethod, reason: 'SSH、远程桌面与服务器运维请使用官方 aTrust 客户端。', verified: false };
  }
  const url = targetUrl(raw);
  if (!url) return { method: 'none' as AccessMethod, reason: '无法读取有效的 HTTP(S) 页面地址。', verified: false };
  const resource = identify(url);
  const campus = policy.campusDomains.some(domain => matchesDomain(new URL(url).hostname, domain));
  if (status.state === 'online' && status.trustedNetwork === true && (campus || resource?.accessMethods.includes('direct'))) {
    return { method: 'direct' as AccessMethod, reason: '本机证据确认校园网在线，建议保留当前页面直接访问。', verified: false };
  }
  if (resource?.accessMethods.includes('carsi')) {
    return { method: 'carsi' as AccessMethod, reason: status.trustedNetwork === false ? '该资源在学校 CARSI 官方目录中。' : '网络位置未知；可尝试官方 CARSI，校内请优先直接访问。', verified: false };
  }
  if (campus && !Object.values(official).some(entry => new URL(entry).hostname === new URL(url).hostname)) {
    return { method: 'webvpn' as AccessMethod, reason: '校内 Web 资源可尝试官方 WebVPN；不代表已验证可访问。', verified: false };
  }
  return { method: 'none' as AccessMethod, reason: '没有官方资源匹配；不宣称该网站支持 CARSI。', verified: false };
}
export function carsiUrl(resource: Resource): string {
  return resource.carsiLaunchUrl ?? official.carsi;
}
export function webvpnHelper(raw: string): string | null {
  const target = targetUrl(raw);
  return target ? `/webvpn.html#${encodeURIComponent(target)}` : null;
}
export function helperTarget(hash: string): string | null {
  try { return targetUrl(decodeURIComponent(hash.replace(/^#/u, ''))); } catch { return null; }
}
export function menuPatterns(): string[] {
  return catalog.filter(r => r.accessMethods.includes('carsi')).flatMap(r => r.domains.flatMap(domain => [`http://*.${domain}/*`, `https://*.${domain}/*`]));
}
export function parseNative(raw: unknown): NetworkStatus {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return unknownStatus('invalid_response');
  const r = raw as Record<string, unknown>;
  const fields = ['schemaVersion', 'provider', 'state', 'trustedNetwork', 'observedAt', 'reasonCode'];
  if (Object.keys(r).some(key => !fields.includes(key)) || r.schemaVersion !== 1 || r.provider !== 'wutnet' || !['online', 'offline', 'unknown'].includes(String(r.state)) || ![true, false, null].includes(r.trustedNetwork as boolean | null) || typeof r.reasonCode !== 'string' || !/^[a-z_]{1,64}$/u.test(r.reasonCode) || (r.observedAt !== null && (typeof r.observedAt !== 'string' || !Number.isFinite(Date.parse(r.observedAt))))) return unknownStatus('invalid_response');
  return { schemaVersion: 1, provider: 'wutnet', state: r.state as NetworkStatus['state'], trustedNetwork: r.trustedNetwork as boolean | null, observedAt: r.observedAt as string | null, reasonCode: r.reasonCode };
}
