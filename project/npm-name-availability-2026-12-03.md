# npm name availability — 2026-12-03

Status: measurement record. Read-only registry checks; nothing published.

## Method

`GET https://registry.npmjs.org/<name>` for 200 candidate names (100 hyphen/plain pairs).
Checked at 2026-12-03T17:36:30Z. HTTP 404 means the name is unregistered; HTTP 200 means an
entry exists. No authentication used; no write operation attempted.

Result: **115 names return 404**, **85 names return 200**, out of 200.

## Critical caveat: 404 does not mean publishable

npm rejects a new package name that is *too similar* to an existing one, and that
check is not exposed by a read-only query. This project already hit it twice:
`agent-kit` was rejected because `agentkit` existed (D-069), and `aitoolkit` was
rejected because the unpublished `ai-toolkit` tombstone existed (D-070).

Therefore a hyphen/plain pair is only plausibly safe when **both** forms are free.
The registry also holds entries with no published version (`no published version`
below); those names are reserved and still block their hyphen variant.
Only a first `npm publish` confirms a name.

## Pairs with both forms unregistered (17)

| Hyphen form | Plain form |
|---|---|
| `skill-runner` | `skillrunner` |
| `tool-base` | `toolbase` |
| `ai-deck` | `aideck` |
| `tool-deck` | `tooldeck` |
| `ai-gear` | `aigear` |
| `tool-gear` | `toolgear` |
| `tool-mesh` | `toolmesh` |
| `skill-plugin` | `skillplugin` |
| `skill-suite` | `skillsuite` |
| `skill-bundle` | `skillbundle` |
| `agent-crate` | `agentcrate` |
| `skill-crate` | `skillcrate` |
| `ai-crate` | `aicrate` |
| `tool-crate` | `toolcrate` |
| `tool-hook` | `toolhook` |
| `skill-worker` | `skillworker` |
| `tool-worker` | `toolworker` |

## Pairs with at least one form registered (83)

| Pair | Hyphen form | Plain form |
|---|---|---|
| agent-skills / agentskills | taken v1.0.4 — qwpm | free |
| ai-skills / aiskills | taken v1.0.0 — zlevainpm | free |
| agent-tools / agenttools | taken v0.0.1 — snaggle | free |
| ai-tools / aitools | taken v1.0.1 — boycode | free |
| agent-kit / agentkit | free | taken v0.0.0 — tejaskumar |
| ai-kit / aikit | free | taken v0.0.1 — alexkern |
| tool-kit / toolkit | free | taken v1.5.4 — ollym |
| skill-kit / skillkit | free | taken v1.24.0 — rohitghumare |
| agent-pack / agentpack | free | taken v0.0.0 — ulivz |
| ai-pack / aipack | free | taken v0.0.1 — jaredpalmer |
| skill-pack / skillpack | free | taken v0.1.3 — joventuraz |
| tool-pack / toolpack | taken v0.0.0 — mxssfd | taken no published version |
| agent-sdk / agentsdk | taken v1.1.65 — dwy | free |
| ai-sdk / aisdk | taken v1.1.1-daily.1.5 — lichuange | free |
| agent-cli / agentcli | taken v1.0.13 — hangxin.yang | free |
| skill-cli / skillcli | taken v1.0.1 — aliadnanaslam | free |
| ai-cli / aicli | taken v0.9.2 — rauchg, ctate, strangle | free |
| tool-cli / toolcli | taken v1.0.0 — xiyangbaixue | free |
| agent-flow / agentflow | taken v0.0.2 — liuzhide | free |
| ai-flow / aiflow | free | taken v2.0.4 — zhoushengmufc, tjdl102306 |
| agent-ops / agentops | free | taken v0.1.0 — tcdent, reibs |
| ai-ops / aiops | free | taken v0.0.0 — strangle |
| agent-hub / agenthub | taken v0.0.1 — arneeshaima | free |
| ai-hub / aihub | free | taken v1.0.2 — grulka |
| skill-hub / skillhub | free | taken v0.4.1 — airano |
| tool-hub / toolhub | free | taken v0.0.1 — nuhmanpk |
| agent-runner / agentrunner | taken v1.0.0 — kamrynohly | free |
| ai-runner / airunner | taken v0.0.1 — dht | free |
| tool-runner / toolrunner | free | taken v1.0.6 — judavi |
| agent-forge / agentforge | taken v2.1.2 — cgeorges | free |
| skill-forge / skillforge | free | taken v0.1.0 — gaearon |
| ai-forge / aiforge | taken no published version | taken v1.2.0 — apowers313 |
| tool-forge / toolforge | free | taken v0.0.1 — sd0001 |
| agent-studio / agentstudio | free | taken v0.4.4 — jeffkit |
| ai-studio / aistudio | taken v0.0.2 — kriguer | free |
| skill-studio / skillstudio | taken v0.4.2 — sergical | free |
| agent-lab / agentlab | free | taken v0.2.10 — rimef |
| ai-lab / ailab | taken v0.0.2-alpha.4 — gantman, kateinkim | free |
| tool-lab / toollab | taken no published version | free |
| agent-box / agentbox | free | taken v0.0.1-security — npm |
| tool-box / toolbox | free | taken v0.2.0 — colinclerk |
| ai-box / aibox | taken v0.0.1 — jaredpalmer | free |
| skill-box / skillbox | free | taken v0.3.7 — canagnostou |
| agent-stack / agentstack | free | taken v1.2.763 — e2tox |
| ai-stack / aistack | taken v0.0.3 — ahmadawais | free |
| tool-stack / toolstack | free | taken v1.4.2 — ecalcutin |
| skill-stack / skillstack | free | taken v0.2.11 — decimasudo |
| agent-core / agentcore | taken v0.0.1-security — npm | free |
| ai-core / aicore | taken v0.1.0 — kmandrup | free |
| tool-core / toolcore | free | taken v1.0.1 — lijiliang |
| skill-core / skillcore | taken no published version | free |
| agent-base / agentbase | taken v9.0.0 — tootallnate | free |
| ai-base / aibase | taken v0.0.0 — atilaz | free |
| skill-base / skillbase | taken v2.0.55 — reaidea | free |
| agent-craft / agentcraft | free | taken v0.0.5 — wildsatchmo |
| skill-craft / skillcraft | free | taken v0.1.10 — blairhudson |
| ai-craft / aicraft | free | taken v0.9.0 — tanguyvans |
| tool-craft / toolcraft | free | taken v0.0.969 — kamilio |
| agent-deck / agentdeck | free | taken v0.4.2 — sean_calgary |
| skill-deck / skilldeck | taken v1.0.0 — counterxing | free |
| agent-gear / agentgear | taken v2.27.0 — deliay | free |
| skill-gear / skillgear | free | taken v0.1.0 — im3 |
| agent-mesh / agentmesh | taken v0.0.1 — andriitsok | free |
| ai-mesh / aimesh | free | taken no published version |
| skill-mesh / skillmesh | free | taken v0.4.2 — piotar |
| agent-vault / agentvault | free | taken v1.0.5 — johnnyclem |
| skill-vault / skillvault | free | taken v0.13.2 — flynnstoneflip |
| ai-vault / aivault | taken v3.5.1 — codymoore | free |
| tool-vault / toolvault | free | taken v1.1.0 — bobdickinson |
| agent-plugin / agentplugin | taken v0.0.22 — sun-flowers | free |
| ai-plugin / aiplugin | taken v1.0.2 — pixeladed | free |
| tool-plugin / toolplugin | taken v0.0.1 — wesley-su | free |
| agent-suite / agentsuite | taken v0.0.0 — xinyaocc | free |
| ai-suite / aisuite | free | taken v0.1.1 — andrewyng |
| tool-suite / toolsuite | free | taken v1.1.1 — zeus1309 |
| agent-bundle / agentbundle | taken v0.1.2 — yujiachen-y | free |
| ai-bundle / aibundle | free | taken v4.0.0 — mberneti |
| tool-bundle / toolbundle | taken no published version | free |
| agent-hook / agenthook | taken v0.1.0 — arjunc137 | free |
| skill-hook / skillhook | free | taken no published version |
| ai-hook / aihook | taken v0.0.1 — wind39 | free |
| agent-worker / agentworker | taken v0.19.0 — lidessen | free |
| ai-worker / aiworker | taken v0.1.0 — afshinmeh | free |

## Observation relevant to naming

The `skill-*` space is occupied by active, adjacent products: `skillkit` (v1.24.0,
portable skills for coding agents), `skillpack` (v0.1.3), `skillhub`, `skillstack`,
`skillbox`, `skillgear`, `skillmesh`, `skillvault`, `skillforge`, `skill-studio`,
`skill-base`. Any new `skill-*` name carries lookalike and similarity-rejection risk.

## Reproduce

```bash
for n in agent-kit agentkit skill-pack skillpack; do
  printf "%s " "$n"; curl -s -o /dev/null -w "%{http_code}\n" "https://registry.npmjs.org/$n";
done
```
