---
kind: upgrade-guide
description: "HTTP 抓取提供方现在在每一跳拒绝非公开目标。"
---
# `web_fetch` 拒绝私有目标

[English](guide.md) | 中文

## 变更

`@deepseek-ai/dsh-web-fetch-http` 过去会抓取 loopback、内网、链路本地、保留地址与云元数据目标。现在它会解析并校验每一跳，以 `WEB_BLOCKED_URL` 拒绝任何非公开结果，并把直接连接的 socket 固定到通过校验的地址。重定向不能把已校验的主机名切换到私有服务。

使用 `web_fetch` 访问本地或私有服务的部署会受影响。系统解析器返回保留的 fake-IP 地址的 TUN 模式代理也会受影响，因为这些结果会在代理收到请求之前无法通过预检。

## 迁移

1. 把私有 `web_fetch` URL 换成公共服务或单独授权的内部工具；HTTP 提供方没有私有地址绕过设置。
2. 对 TUN 模式代理，配置让 Harness 进程获得全局可路由地址的 DNS；如果没有这种 DNS，就从组合中移除 `@deepseek-ai/dsh-tool-web`。
3. 确认公网 URL 仍能抓取且私有 URL 返回 `WEB_BLOCKED_URL`；运行 `pnpm exec vitest run packages/web/web-fetch-http/tests` 验证提供方策略。