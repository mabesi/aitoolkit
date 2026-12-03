# npm name availability — second batch (100 names) — 2026-12-03

Status: measurement record. Read-only registry checks; nothing published.

## Method

`GET https://registry.npmjs.org/<name>` for 100 candidate names, checked at
2026-12-03T20:29:52Z. HTTP 404 = unregistered, HTTP 200 = entry exists.
Result: **73 free**, **27 taken**.

For every name that returned 404, plausible hyphenations were also queried
(e.g. `aitoolkit` → `ai-toolkit`), because npm rejects names that are too
similar to an existing entry and that check has no read-only API. This
project hit exactly that twice (D-069, D-070).

## Free names, in requested order

```text
aitools
aiagents
agenttools
agentskills
aiskills
mcpserver
aitoolkit
llmtools
llmagents
agentbuilder
agentrunner
agentflow
toolcalling
functioncalling
agentsuite
skilltools
skilltool
mcpclient
mcpframework
mcpkit
aiworkflow
agentworkflow
aistudio
skillrunner
skillplugin
skillsuite
skillbundle
skillcrate
skillworker
aimodule
prompttools
contexttools
agentcontext
aicontext
agentmemory
aimemory
agentruntime
airuntime
aiplatform
agentplatform
agentplugins
aiplugins
aiconnector
agentconnector
agentbridge
aibridge
agentadapter
aiadapter
tooladapter
agentautomation
aiautomation
agentorchestration
aiorchestration
toolintegration
tasktools
actionkit
actiontools
packai
toolkitai
agentsai
pluginpack
pluginforge
workflowtools
workflowhub
flowkit
agentmesh
aigraph
toolgraph
aistack
agentcatalog
agentlibrary
agentforge
contextforge
```

## Free, but with a registered hyphenation (similarity risk)

- `aitools` → `ai-tools` (v1.0.1, boycode)
- `aiagents` → `ai-agents` (v0.2.1, andcastillo)
- `agenttools` → `agent-tools` (v0.0.1, snaggle)
- `agentskills` → `agent-skills` (v1.0.4, qwpm)
- `aiskills` → `ai-skills` (v1.0.0, zlevainpm)
- `mcpserver` → `mcp-server` (v0.0.9, melvincarvalho)
- `llmtools` → `llm-tools` (v0.2.6, jahands)
- `llmagents` → `llm-agents` (v1.6.6, aschentech)
- `agentbuilder` → `agent-builder` (v0.0.8-rc.1, darosluan)
- `agentrunner` → `agent-runner` (v1.0.0, kamrynohly)
- `agentflow` → `agent-flow` (v0.0.2, liuzhide)
- `toolcalling` → `tool-calling` (v0.0.1, eros.dev)
- `functioncalling` → `function-calling` (v1.5.0, zsh2401)
- `agentsuite` → `agent-suite` (v0.0.0, xinyaocc)
- `skilltools` → `skill-tools` (v0.4.1, pyyush)
- `mcpclient` → `mcp-client` (v1.13.1, punkpeye)
- `mcpframework` → `mcp-framework` (v0.2.22, quantgeekdev)
- `mcpkit` → `mcp-kit` (v1.2.8, studentzhoujun)
- `aiworkflow` → `ai-workflow` (v0.1.19, wincax8968)
- `agentworkflow` → `agent-workflow` (v2.1.2, baryon)
- `aistudio` → `ai-studio` (v0.0.2, kriguer)
- `aimodule` → `ai-module` (v1.0.1, jjang)
- `agentcontext` → `agent-context` (v1.0.4, nt9142)
- `aicontext` → `ai-context` (v1.6.2, csanz, sipex)
- `agentmemory` → `agent-memory` (v1.0.0, kenryu)
- `aimemory` → `ai-memory` (v1.0.0, itaichroma)
- `agentruntime` → `agent-runtime` (v0.1.0, transmittr)
- `airuntime` → `ai-runtime` (v0.0.1, jaredpalmer)
- `aiplatform` → `ai-platform` (v0.0.0, ulivz)
- `agentplatform` → `agent-platform` (v0.1.0, pranshuchittora)
- `agentplugins` → `agent-plugins` (v0.5.0, linkary)
- `aiplugins` → `ai-plugins` (v0.0.3, aaronccasanova)
- `aiconnector` → `ai-connector` (v0.0.14, jaredpalmer)
- `agentconnector` → `agent-connector` (v0.1.0, ken-jo)
- `agentbridge` → `agent-bridge` (v0.6.2, cote-star)
- `aibridge` → `ai-bridge` (v1.2.8, picocreator)
- `agentadapter` → `agent-adapter` (v0.0.1, jaycoolh)
- `agentorchestration` → `agent-orchestration` (v0.6.1, madebyaris)
- `aiorchestration` → `ai-orchestration` (no published version)
- `tasktools` → `task-tools` (v1.0.24, js-mengyue)
- `actionkit` → `action-kit` (v1.1.2, joaorza3)
- `actiontools` → `action-tools` (no published version)
- `agentsai` → `agents-ai` (v0.0.2, lucaslunzmann)
- `pluginforge` → `plugin-forge` (v0.2.0, buxizhou)
- `workflowtools` → `workflow-tools` (no published version)
- `flowkit` → `flow-kit` (v1.0.2, d-band)
- `agentmesh` → `agent-mesh` (v0.0.1, andriitsok)
- `aigraph` → `ai-graph` (v0.0.0-alpha.0, backend-recruit)
- `aistack` → `ai-stack` (v0.0.3, ahmadawais)
- `agentlibrary` → `agent-library` (v3.0.0, codebreeze)
- `agentforge` → `agent-forge` (v2.1.2, cgeorges)
- `contextforge` → `context-forge` (v3.2.9, webdevtoday)

Additional cases checked by hand, because the hyphenation model does not
tokenize `toolkit`:

- `aitoolkit` → `ai-toolkit` (registered). This is the exact name pair that npm
  rejected in D-069, so the free 404 on the concatenation does not survive
  publication.
- `toolkitai` → `toolkit-ai` (registered).

Net: **54 of the 73 free names have a registered hyphen twin** and are therefore
likely to be rejected for similarity. **19 have none**: `skilltool`,
`skillrunner`, `skillplugin`, `skillsuite`, `skillbundle`, `skillcrate`,
`skillworker`, `prompttools`, `contexttools`, `aiadapter`, `tooladapter`,
`agentautomation`, `aiautomation`, `toolintegration`, `packai`, `pluginpack`,
`workflowhub`, `toolgraph`, `agentcatalog`.

## Full results

| Name | Status | Version | Description | Modified | Maintainers |
|---|---|---|---|---|---|
| aitools | free | | | | |
| aiagents | free | | | | |
| agenttools | free | | | | |
| agentskills | free | | | | |
| aiskills | free | | | | |
| agentframework | taken | v2.0.4 | TypeScript that scales | 2024-08-21T03:40:55.874Z | agentframework-admin |
| mcpserver | free | | | | |
| mcptools | taken | v0.0.1 | mcptools index | 2025-02-25T03:59:58.013Z | shern |
| aitoolkit | free | | | | |
| llmtools | free | | | | |
| llmagents | free | | | | |
| agentbuilder | free | | | | |
| agentrunner | free | | | | |
| agentflow | free | | | | |
| toolcalling | free | | | | |
| functioncalling | free | | | | |
| agentsuite | free | | | | |
| skilltools | free | | | | |
| skilltool | free | | | | |
| mcpclient | free | | | | |
| mcpframework | free | | | | |
| mcpkit | free | | | | |
| agentstudio | taken | v0.4.4 | AgentStudio - AI-powered agent workspace with Claude integration. One command to start your AI agent studio. | 2026-02-14T12:20:59.977Z | jeffkit |
| aiworkflow | free | | | | |
| agentworkflow | free | | | | |
| aistudio | free | | | | |
| skillrunner | free | | | | |
| skillplugin | free | | | | |
| skillsuite | free | | | | |
| skillbundle | free | | | | |
| skillcrate | free | | | | |
| skillworker | free | | | | |
| aimodule | free | | | | |
| prompttools | free | | | | |
| promptkit | taken | v0.0.1 | Scaffold TypeScript npm packages using this template to bootstrap your next library. | 2023-01-20T00:54:24.716Z | nyloc |
| contexttools | free | | | | |
| agentcontext | free | | | | |
| aicontext | free | | | | |
| agentmemory | free | | | | |
| aimemory | free | | | | |
| agentops | taken | v0.1.0 | TypeScript implementation of the AgentOps SDK | 2025-06-05T18:03:30.576Z | tcdent, reibs |
| aiops | taken | v0.0.0 | Reserved package name | 2026-01-19T09:33:47.242Z | strangle |
| agentruntime | free | | | | |
| airuntime | free | | | | |
| aiplatform | free | | | | |
| agentplatform | free | | | | |
| agentplugins | free | | | | |
| aiplugins | free | | | | |
| aiconnector | free | | | | |
| agentconnector | free | | | | |
| agentbridge | free | | | | |
| aibridge | free | | | | |
| toolbridge | taken | v0.1.2 | One project-level bridge for selected npm-declared agent tools via MCP and native adapters. | 2026-05-28T17:06:40.163Z | jian_03 |
| agentadapter | free | | | | |
| aiadapter | free | | | | |
| tooladapter | free | | | | |
| agentautomation | free | | | | |
| aiautomation | free | | | | |
| agentorchestration | free | | | | |
| aiorchestration | free | | | | |
| toolintegration | free | | | | |
| functionkit | taken | v3.4.0 | A lodash ripoff | 2022-05-03T01:03:22.569Z | shehabtweel99 |
| taskkit | taken | v3.2.1 | Task runner | 2022-06-27T04:01:58.544Z | jga, dawnerd, ecwillis, orthagonal1, alaguna, aleperez92 |
| taskflow | taken | v1.0.1 | An isomorphic library to implement task flows | 2022-06-27T04:01:42.500Z |  |
| tasktools | free | | | | |
| actionkit | free | | | | |
| actiontools | free | | | | |
| packai | free | | | | |
| toolkitai | free | | | | |
| agentsai | free | | | | |
| pluginkit | taken | v0.3.3 |  | 2025-07-29T16:40:10.248Z | bijsven.nl |
| pluginpack | free | | | | |
| pluginforge | free | | | | |
| workflowkit | taken | v0.0.2 | CLI for installing workflows into your projects | 2025-12-06T18:29:59.147Z | alex_holovach |
| workflowtools | free | | | | |
| workflowhub | free | | | | |
| flowkit | free | | | | |
| flowforge | taken | no published version |  | 2025-08-31T00:40:49.200Z | kenkaiiii |
| agentmesh | free | | | | |
| agentgraph | taken | v0.0.1 |  | 2024-12-12T12:35:33.834Z | jonschlinkert |
| aigraph | free | | | | |
| toolgraph | free | | | | |
| agentchain | taken | v0.0.1-alpha.0 | VibeFlow is under development, Stay tuned for updates as we build out the features and functionality of VibeFlow! | 2026-05-11T11:17:59.466Z | liangshuai |
| aichain | taken | v0.0.25 | A react library developed with dumi | 2023-06-14T14:00:48.015Z | shuawei |
| toolchain | taken | no published version |  | 2017-06-07T09:40:24.276Z |  |
| agentstack | taken | v1.2.763 | Enterprise Application Stack for TypeScript | 2022-06-13T02:30:45.923Z | e2tox |
| aistack | free | | | | |
| toolstack | taken | v1.4.2 | A toolkit for faster and safer development (logging, errors, HTTP client, mocks, and templates) | 2025-04-29T18:28:01.919Z | ecalcutin |
| toolhub | taken | v0.0.1 | 🧰 A lightweight, pluggable function-calling toolkit for LLMs (OpenAI, Gemini, Claude) | 2025-07-08T05:06:55.711Z | nuhmanpk |
| aihub | taken | v1.0.2 | Artificial Intelligence Hub for Tensor Flow | 2022-04-11T13:01:04.346Z | grulka |
| agentregistry | taken | v0.1.3 | Minimal local NPM registry server for agent-to-agent package sharing | 2026-02-09T19:19:52.179Z | giuseppe-scotto-lavina |
| toolregistry | taken | no published version |  | 2025-10-01T08:12:21.419Z |  |
| agentcatalog | free | | | | |
| agentlibrary | free | | | | |
| agentvault | taken | v1.0.5 | Production infrastructure for deploying and running AI agents on Internet Computer canisters | 2026-07-13T18:51:11.735Z | johnnyclem |
| toolvault | taken | v1.1.0 | ToolVault: An Integrated platform for AI agent tool management and security | 2025-09-04T05:30:41.630Z | bobdickinson |
| agentforge | free | | | | |
| toolforge | taken | v0.0.1 | Placeholder package for Toolforge interface library | 2022-05-22T01:23:48.650Z | sd0001 |
| promptforge | taken | v0.1.0 | Adaptive Prompt Intelligence & Orchestration SDK - Manage, optimize, and serve prompts for LLMs with versioning, feedback loops, and multi-provider support | 2025-10-26T16:23:53.396Z | yashgupta15 |
| contextforge | free | | | | |

## Reproduce

```bash
for n in aitools aiagents aitoolkit; do
  printf "%s " "$n"; curl -s -o /dev/null -w "%{http_code}\n" "https://registry.npmjs.org/$n";
done
```
