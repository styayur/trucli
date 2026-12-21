# Privacy — Gateway v0.2.0

No telemetry, account storage, history collection or diagnostic uploads. No remote catalog fetches. No content scripts, page DOM edits, cookie access or automatic login. Opening an official portal or database shortcut makes a normal user-initiated browser request to that third party, subject to its policies.

The popup reads the active page's URL/title when you open it under activeTab. Context-menu events supply only the selected page/link target. WebVPN targets are validated HTTP(S) addresses without embedded credentials; query strings and fragments are retained to preserve the complete address. They may still contain sensitive parameters: inspect them before copying. They are displayed as text, placed only in a local extension helper fragment, not persisted or sent automatically to WebVPN. Clipboard access is requested only when you click Copy; refusal leaves manual text selection available.

Required permissions: activeTab (one user-activated page), contextMenus (scoped browser menus), storage (extension-local capability; no browsing history is written). Optional: clipboardWrite and nativeMessaging. No all_urls, cookies, history, webRequest, proxy, tabs or broad host permissions.

The optional native host reads only its own explicitly configured script path and exact-origin allowlist. It invokes the fixed status command only after the user presses refresh. wutnet itself may probe the network, establish its own portal session, write diagnostic logs, or migrate its trust configuration. Trucli receives only process stdout, parses supported JSON, and returns an allowlisted status; no raw fields, cookies, CSRF, usernames, passwords or complete IPs are exported. It never reads wutnet's password file or invokes auto/login/setup/install. Scripts are user-trusted executable code, not sandboxed. Same-user tampering is outside the boundary.

Provider errors are returned as fixed reason codes rather than raw error output. Online status with no trustworthy campus evidence leaves trustedNetwork null. Popup closing/restarting resets network evidence instead of treating an old observation as current. No polling, alarms or automatic query after navigation.

Uninstalling the extension removes its browser-owned local state. Uninstalling the native registration preserves the user's files and wutnet configuration; remove your installation files manually if desired. The historical CLI has different explicitly initiated proxy behavior and sensitive local recovery files, documented separately in LEGACY and SECURITY.
