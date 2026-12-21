import { defineConfig } from 'wxt';

export default defineConfig({
  srcDir: 'extension',
  webExt: { disabled: true },
  watchOptions: { ignored: ['**/playwright-report/**', '**/test-results/**', '**/dist/**', '**/target/**'] },
  manifest: {
    name: 'Trucli — Campus Access Coordinator',
    description: '校园资源访问建议、官方 WebVPN 与 CARSI 入口。无需自动登录或接管网络。',
    version: '0.2.0',
    permissions: ['activeTab', 'contextMenus', 'storage'],
    optional_permissions: ['clipboardWrite', 'nativeMessaging'],
    action: { default_title: 'Trucli Gateway' },
  },
  vite: () => ({ esbuild: { jsx: 'automatic', jsxImportSource: 'preact' } }),
});
