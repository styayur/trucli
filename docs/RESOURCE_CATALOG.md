# Official resource catalog — v1

Sources inspected on **2026-12-21**:

- https://carsi.whut.edu.cn/ — 13 official table rows, all described by the school as WAYFless shortcuts.
- https://nic.whut.edu.cn/service_guides/network/202609/t20260904_1415666.html — September 2026 guide, explicitly lists CNKI, Wanfang, CQVIP, Chaoxing, Web of Science, ScienceDirect, Springer, IEEE and EBSCO.

The resulting catalog has **15 unique platforms**: 12 after merging duplicate Springer rows, plus CNKI, CQVIP and Chaoxing from the newer guide. SpringerLink and Springer eBooks use the same host and shortcut and are a single platform. ProQuest Research Library and PQDT are separate products with distinct hosts/launch URLs. IEEE/IET refers only to the official IEEE Xplore entry, not every ieee.org or IET website.

Each record contains id, displayName, domains, accessMethods, officialUrl, nullable carsiLaunchUrl, sourceUrl, lastVerified and status. `official-listed` and lastVerified mean source-page inspection only, not a live login, subscription or article access result. No live authentication was attempted.

Official shortcut strings are copied verbatim, including encoded nested targets and HTTP official homepage URLs. CNKI/CQVIP/Chaoxing have no verified school WAYFless shortcut; they open the school CARSI portal. Unknown resources never receive CARSI support claims. On 2026-12-21, read-only HTTP headers confirmed webofknowledge.com redirects to www.webofscience.com/wos/ and search.proquest.com redirects to www.proquest.com. The exact www.emerald.com host appears in the school-listed shortcut itself; the older emeraldinsight.com homepage returned 403, which is not login or support evidence. No broader Emerald root alias is inferred. Other aliases require official-source verification.

Domains are normalized URL hostnames, exact or suffix matches preceded by a literal dot. No substring matching, wildcards in data, path/query matching or arbitrary rule execution. Context-menu match patterns are generated only from these domains and every event is revalidated. Broad platform roots such as ieee.org, acs.org or iop.org are deliberately not used.

For an update: inspect the latest official pages; preserve per-entry provenance; verify aliases and exact shortcuts; amend catalogVersion/lastVerified; validate `schemas/resource-catalog.v1.json`, unique IDs/domain ownership and complete required-platform coverage with Vitest. Run Playwright and review changed navigation endpoints. Do not silently replace shortcuts with guessed authentication URLs. Ship updates through reviewed, checksum-published releases; no remote rule code.
