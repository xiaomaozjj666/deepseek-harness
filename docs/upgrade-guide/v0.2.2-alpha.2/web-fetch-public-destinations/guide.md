---
kind: upgrade-guide
description: "The HTTP fetch provider now rejects non-public destinations on every request hop."
---
# `web_fetch` rejects private destinations

English | [中文](guide.zh.md)

## Change

`@deepseek-ai/dsh-web-fetch-http` previously fetched loopback, private-network, link-local, reserved, and cloud metadata destinations. It now resolves and validates every hop, rejects any non-public answer with `WEB_BLOCKED_URL`, and pins direct sockets to the validated addresses. Redirects cannot switch a validated hostname to a private service.

Deployments that used `web_fetch` for local or private services are affected. TUN-mode proxies whose system resolver returns reserved fake-IP addresses are also affected because those answers fail preflight before the proxy receives the request.

## Migration

1. Replace private `web_fetch` URLs with a public service or a separately authorized internal tool; the HTTP provider has no private-address bypass setting.
2. For a TUN-mode proxy, configure DNS that returns globally routable addresses to the Harness process, or remove `@deepseek-ai/dsh-tool-web` from the composition if no such DNS is available.
3. Confirm that public URLs still fetch and private URLs return `WEB_BLOCKED_URL`; run `pnpm exec vitest run packages/web/web-fetch-http/tests` to exercise the provider policy.