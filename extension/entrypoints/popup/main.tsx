import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { browser } from 'wxt/browser';
import { identify, official, recommend, unknownStatus, type NetworkStatus } from '../../core/access';
import data from '../../catalog/resources.json';
import { currentPage, openCarsi, openWebvpn, refreshNetwork } from '../../core/browser';
import '../style.css';

const labels = { direct: '直接访问', carsi: 'CARSI', webvpn: 'WebVPN', atrust: 'aTrust', none: '暂无建议' };
function Popup() {
  const [page, setPage] = useState<{ url?: string; title?: string }>({});
  const [network, setNetwork] = useState<NetworkStatus>(unknownStatus());
  const [info, setInfo] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => { void currentPage().then(setPage).catch(() => setMessage('浏览器未提供当前页面地址。')); }, []);
  const resource = identify(page.url);
  const decision = recommend(page.url, network);
  async function visit() {
    try {
      if (decision.method === 'webvpn') await openWebvpn(page.url);
      if (decision.method === 'carsi') await openCarsi(page.url);
      if (decision.method === 'atrust') await browser.tabs.create({ url: official.atrust });
      if (decision.method === 'direct') setMessage('请返回当前页面直接访问；Trucli 尚未验证资源可达性。');
    } catch { setMessage('打开失败，请手动使用下方官方入口。'); }
  }
  async function refresh() {
    setBusy(true);
    try { setNetwork(await refreshNetwork()); } catch { setNetwork(unknownStatus('query_failed')); }
    finally { setBusy(false); }
  }
  return <main class="popup">
    <header><span class="brand">trucli<span class="brand-dot">.</span></span><button class="info-button" aria-label={info ? '返回首页' : '信息中心'} onClick={() => setInfo(!info)}>{info ? '←' : 'i'}</button></header>
    {info ? <section class="information">
      <h1>信息中心</h1>
      <h2>资源与建议</h2><p>{resource ? `${resource.displayName} · 精确主机或点分子域名匹配` : '未匹配官方学术资源目录'}</p><p>{decision.reason}</p>
      {resource && <a href={resource.sourceUrl} target="_blank" rel="noreferrer">查看官方匹配依据 ↗</a>}
      <h2>四种访问方式</h2><p>校园网：已有授权下直接访问。WebVPN：登录官方网页后粘贴目标地址。CARSI：学校与数据库之间的联邦身份认证。aTrust：官方客户端，用于 SSH、远程桌面等非 Web 服务。</p>
      <button class="secondary" onClick={() => void browser.tabs.create({ url: official.atrust })}>打开官方 aTrust 入口 ↗</button>
      <h2>wutnet 状态来源</h2><p>状态：{network.state === 'unknown' ? '未知' : network.state === 'online' ? '互联网在线' : '离线'}；校园信任：{network.trustedNetwork === null ? '未知' : network.trustedNetwork ? '有证据' : '未匹配'}。</p><p class="metadata">{network.reasonCode}{network.observedAt ? ` · ${network.observedAt}` : ''}</p>
      <p>可选本机组件，须自行安装并配置可信脚本路径。仅点击下方按钮查询：wutnet 会进行网络探测，可能写本地诊断日志或迁移配置。不会自动登录或后台轮询。</p>
      <button class="secondary" disabled={busy} onClick={() => void refresh()}>{busy ? '正在查询…' : '同意并刷新本机状态'}</button>
      <h2>权限与隐私</h2><p>只读取主动打开弹窗的当前页面，提供右键菜单。复制和本机状态权限按需申请。不读取 Cookie、账号密码或浏览历史，不上传诊断。目标地址可能包含敏感参数，请复制前自行检查。</p>
      <h2>版本与资源目录</h2><p>Gateway v0.2.0 · AGPL-3.0-only<br/>目录 {data.catalogVersion} · {data.resources.length} 个平台。官方列出不等于认证或订阅已验证。暂无真实校园认证验收。</p>
      <a href={official.help} target="_blank" rel="noreferrer">学校 VPN 帮助 ↗</a>
    </section> : <section>
      <p class="eyebrow">CAMPUS ACCESS COORDINATOR</p>
      <h1>校园资源，<br/>换个入口就好。</h1>
      <div class="current"><p class="metadata">当前页面</p><h2>{resource?.displayName ?? page.title ?? '等待页面识别'}</h2><p class="hostname">{page.url ? (() => { try { return new URL(page.url).hostname || '非 Web 页面'; } catch { return '未知地址'; } })() : '未知'}</p></div>
      <div class="recommendation"><p class="metadata">建议访问方式 · 未验证可达</p><strong>{labels[decision.method]}</strong><p>{decision.reason}</p></div>
      <button class="primary" disabled={decision.method === 'none'} onClick={() => void visit()}>智能访问 <span aria-hidden="true">↗</span></button>
      <nav aria-label="官方访问入口"><button onClick={() => void openWebvpn(page.url).catch(() => setMessage('打开失败'))}>WebVPN <span aria-hidden="true">↗</span></button><button onClick={() => void openCarsi(page.url).catch(() => setMessage('打开失败'))}>CARSI <span aria-hidden="true">↗</span></button></nav>
      <p class="metadata network-label">wutnet：{network.state === 'unknown' ? '未知 · 可在 i 中主动查询' : network.state === 'online' ? '互联网在线 · 校园位置未必已知' : '离线 · 查看 i 中证据'}</p>
    </section>}
    {message && <p class="notice" role="status">{message}</p>}
  </main>;
}
render(<Popup />, document.getElementById('app')!);
