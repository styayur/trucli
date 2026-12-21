import { describe, expect, it } from 'vitest';
import Ajv from 'ajv';
import schema from '../../schemas/resource-catalog.v1.json';
import nativeSchema from '../../schemas/native-status.v1.json';
import policySchema from '../../schemas/access-policy.v1.json';
import policy from '../catalog/policy.json';
import data from '../catalog/resources.json';
import { catalog, carsiUrl, helperTarget, identify, matchesDomain, menuPatterns, official, parseNative, recommend, targetUrl, unknownStatus } from '../core/access';

describe('exact hostname boundaries', () => {
  it.each(['https://www.cnki.net/a', 'https://kns.cnki.net/a', 'https://CNKI.NET./'])('matches %s', url => expect(identify(url)?.id).toBe('cnki'));
  it.each(['https://cnki.net.evil.invalid', 'https://evilcnki.net', 'https://evil.invalid/cnki.net', 'https://cnki.net@evil.invalid', 'javascript:alert(1)', 'not a url', 'https://evil.invalid/?url=cnki.net'])('rejects %s', url => expect(identify(url)).toBeNull());
  it('does not match sibling or higher parent domains', () => {
    expect(matchesDomain('ieee.org', 'ieeexplore.ieee.org')).toBe(false);
    expect(matchesDomain('shop.ieee.org', 'ieeexplore.ieee.org')).toBe(false);
    expect(identify('https://www.proquest.com/docview/1')?.id).toBe('proquest');
  });
});
describe('official catalog', () => {
  it('validates versioned schema and all required resources', () => {
    expect(new Ajv().compile(policySchema)(policy)).toBe(true);
    const validate = new Ajv().compile(schema);
    expect(validate(data), JSON.stringify(validate.errors)).toBe(true);
    expect(validate({ ...data, resources: [{ ...data.resources[0], domains: ['*.cnki.net'] }] })).toBe(false);
    expect(new Set(catalog.map(r => r.id)).size).toBe(catalog.length);
    for (const id of ['cnki', 'wanfang', 'wos', 'elsevier', 'ieee', 'springer', 'ebsco', 'iop', 'rsc', 'emerald', 'proquest', 'acs', 'pqdt']) expect(catalog.some(r => r.id === id)).toBe(true);
    const domains = catalog.flatMap(resource => resource.domains);
    expect(new Set(domains).size).toBe(domains.length);
    for (const resource of catalog) {
      for (const domain of resource.domains) {
        expect(identify(`https://${domain}/`)?.id).toBe(resource.id);
        expect(identify(`https://${domain}.evil.invalid/`)).toBeNull();
      }
      expect(targetUrl(resource.officialUrl)).not.toBeNull();
      expect(targetUrl(carsiUrl(resource))).not.toBeNull();
    }
  });
  it('only builds context menu patterns from approved hostnames', () => {
    expect(menuPatterns()).toContain('https://*.cnki.net/*');
    expect(menuPatterns()).not.toContain('<all_urls>');
  });
});
describe('recommendations are not authentication', () => {
  it('chooses direct only with positive campus and online evidence', () => {
    expect(recommend('https://www.cnki.net', { ...unknownStatus(), state: 'online', trustedNetwork: true }).method).toBe('direct');
    expect(recommend('https://lib.whut.edu.cn', { ...unknownStatus(), state: 'online', trustedNetwork: true }).method).toBe('direct');
    expect(recommend('https://www.cnki.net', { ...unknownStatus(), state: 'online', trustedNetwork: null }).method).toBe('carsi');
    expect(recommend('https://www.cnki.net', unknownStatus()).reason).toContain('未知');
    expect(recommend('https://www.cnki.net', { ...unknownStatus(), state: 'offline', trustedNetwork: false }).method).toBe('carsi');
  });
  it('separates academic, campus web, administration and unknown pages', () => {
    expect(recommend('https://lib.whut.edu.cn', unknownStatus()).method).toBe('webvpn');
    expect(recommend('ssh://server.invalid', unknownStatus()).method).toBe('atrust');
    expect(recommend('https://server.invalid', unknownStatus(), 'administration').method).toBe('atrust');
    expect(recommend('https://unknown.invalid', unknownStatus()).method).toBe('none');
    expect(recommend('https://vpn.whut.edu.cn', unknownStatus()).method).toBe('none');
    expect(recommend(undefined, unknownStatus()).method).toBe('none');
    expect(recommend('https://www.cnki.net', unknownStatus()).verified).toBe(false);
  });
});
describe('WebVPN manual target handling', () => {
  const url = 'https://lib.whut.edu.cn/search?q=%E6%96%87%E7%8C%AE&next=https%3A%2F%2Fexample.invalid%2Fx#page=2';
  it('round trips the complete URL without fabricating a gateway URL', () => {
    expect(helperTarget(`#${encodeURIComponent(url)}`)).toBe(url);
    expect(official.webvpn).toBe('https://webvpn.whut.edu.cn/');
  });
  it.each(['file:///C:/secret', 'javascript:alert(1)', 'https://user:password@cnki.net', 'https://cnki.net/\nfoo', '%E0%A4%A', 'x'.repeat(8193)])('rejects unsafe target %s', raw => expect(targetUrl(raw)).toBeNull());
  it('rejects malformed helper hash', () => expect(helperTarget('#%E0%A4%A')).toBeNull());
});
describe('native boundary', () => {
  it('validates unknown and retains no arbitrary fields', () => {
    expect(new Ajv().compile(nativeSchema)(unknownStatus())).toBe(true);
    expect(parseNative({ ...unknownStatus(), password: 'secret', ip: '192.0.2.1' })).toEqual(unknownStatus('invalid_response'));
    expect(parseNative({ ...unknownStatus(), state: 'authenticated' }).state).toBe('unknown');
    expect(parseNative({ ...unknownStatus(), trustedNetwork: 'true' }).state).toBe('unknown');
    expect(parseNative({ ...unknownStatus(), observedAt: 'garbage' }).reasonCode).toBe('invalid_response');
    expect(parseNative(null).state).toBe('unknown');
    expect(parseNative({ ...unknownStatus(), state: 'online', observedAt: '2026-12-21T10:00:00Z' }).state).toBe('online');
  });
});
