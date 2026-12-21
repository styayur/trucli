import { render } from 'preact';
import { useState } from 'preact/hooks';
import { browser } from 'wxt/browser';
import { helperTarget, official } from '../../core/access';
import { copyTarget } from '../../core/browser';
import '../style.css';

function Helper() {
  const target = helperTarget(location.hash);
  const [message, setMessage] = useState('');
  async function copy() {
    try { await copyTarget(target!); setMessage('已复制。请登录 WebVPN 后粘贴到官方地址栏。'); }
    catch (error) { setMessage(error instanceof Error ? error.message : '复制失败，请手动选择地址。'); }
  }
  return <main class="helper"><header><span class="brand">trucli<span class="brand-dot">.</span></span><span class="metadata">WEBVPN</span></header><p class="eyebrow">官方入口 · 手动认证</p><h1>把这个地址，<br/>带到 WebVPN。</h1><p>1. 复制下方完整目标地址。<br/>2. 打开学校 WebVPN，自行登录。<br/>3. 将地址粘贴到官方地址栏访问。</p><label for="target">目标 URL</label><textarea id="target" readOnly value={target ?? '无效或不支持的地址'} rows={5}/><p class="metadata">地址可能含私有参数，请检查后再复制。不自动认证，不构造内部代理 URL。</p><button class="primary" disabled={!target} onClick={() => void copy()}>复制 URL</button><button class="secondary" onClick={() => void browser.tabs.create({ url: official.webvpn })}>打开官方 WebVPN ↗</button>{message && <p role="status" class="notice">{message}</p>}</main>;
}
render(<Helper />, document.getElementById('app')!);
