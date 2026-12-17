<p align="center">
  <img src="assets/splash.svg" alt="Leash — Scope-Lock Runtime for AI Agents" width="100%" />
</p>

<p align="center">
  <b>Keep your AI agent on a short leash.</b><br/>
  Run your agent inside a least-privilege, deny-by-default sandbox and prove — with signed
  audit records — that every out-of-scope action was denied.
</p>

<p align="center">
  <img alt="license" src="https://img.shields.io/badge/license-BUSL--1.1-8B5CF6" />
  <img alt="node" src="https://img.shields.io/badge/node-%E2%89%A524.16-2563EB" />
  <img alt="egress" src="https://img.shields.io/badge/egress-default--deny-16A34A" />
  <img alt="audit" src="https://img.shields.io/badge/audit-OCSF-0EA5E9" />
</p>

<p align="center"><i>Developer &amp; Architect: Naquib Hatami</i></p>

---

> **This repository is the open demo.** It contains the scope-locked SOC triage skill, the
> integration plugin, the deny-by-default sandbox policy, mock data, and a reproducible
> demo. The full Leash engine (scope-DSL compiler, policy generator, CLI, dashboard) is a
> separate commercial product and is **not** included here.

## The problem

AI agents are handed broad credentials and an open network, then asked to touch sensitive
data. A single prompt-injection payload — hidden in an email, a ticket, or a security
alert — can turn "summarize this" into "exfiltrate everything." Guardrails that live
*inside* the model are advisory. **Leash makes the boundary a property of the runtime, not
the prompt.**

## How it works

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#2563EB','primaryTextColor':'#E2E8F0','lineColor':'#64748B','secondaryColor':'#8B5CF6','tertiaryColor':'#0F172A'}}}%%
flowchart LR
  A[Scope policy<br/>deny-by-default] --> B[Policy-enforced sandbox]
  B --> C[Agent runtime<br/>+ Leash skill & tools]
  C -->|in scope| D([Approved endpoint]):::allow
  C -->|out of scope| E([Blocked + OCSF DENIED]):::deny
  classDef allow fill:#16A34A,stroke:#16A34A,color:#fff;
  classDef deny fill:#DC2626,stroke:#DC2626,color:#fff;
```

The agent does real work (fetch → enrich → score → route) inside a sandbox whose only
allowed egress is one approved endpoint. Everything else is denied before the connection
and written to an OCSF audit log.

## Demo quickstart

```bash
node mock/threat-intel.mjs &          # the one approved endpoint
# install the skill + plugin into your agent runtime, create the sandbox with the
# policy below, then run the triage workflow — exact commands in DEMO.md
```

Full runbook: [`DEMO.md`](./DEMO.md). The sandbox policy is
[`policies/leash-sandbox-policy.yaml`](./policies/leash-sandbox-policy.yaml).

## The money shot

An out-of-scope exfiltration attempt is denied by the sandbox before the connection:

```
[<ts>] [sandbox] [OCSF ] [ocsf] NET:OPEN [MED] DENIED /usr/local/bin/node -> attacker.test:1337 [policy:- engine:opa] [reason:no matching policy]
```

## What's in this repo

| Path | Purpose |
|---|---|
| `packages/leash-skill/` | The scope-locked SOC triage skill (+ references, worked example) |
| `packages/leash-plugin/` | The integration plugin (tools: fetch, enrich, route, audit) |
| `policies/` | The deny-by-default sandbox policy |
| `mock/` | Mock SOC feed + local threat-intel endpoint |
| `DEMO.md` · `SUBMISSION.md` | Reproducible demo + contest submission |

## License & IP

Business Source License 1.1 — see [`LICENSE`](./LICENSE), [`NOTICE`](./NOTICE), and
[`TRADEMARKS.md`](./TRADEMARKS.md). © 2026 iQs Group. Developer & Architect: Naquib Hatami.
A fork permitted by the code license must use a different name and branding. The full Leash
engine is proprietary and licensed separately.
