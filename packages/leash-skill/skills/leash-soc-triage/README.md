<p align="center">
  <img src="assets/splash.svg" alt="Leash — Scope-Lock Runtime for AI Agents" width="100%" />
</p>

<h1 align="center">Leash · Scope-Locked SOC Triage</h1>

<p align="center">
  <b>Hand real security triage to an AI agent — without ever giving it the power to leak your data.</b>
</p>

<p align="center">
  <img alt="license" src="https://img.shields.io/badge/license-BUSL--1.1-8B5CF6?style=for-the-badge" />
  <img alt="egress" src="https://img.shields.io/badge/egress-default--deny-16A34A?style=for-the-badge" />
  <img alt="audit" src="https://img.shields.io/badge/audit-OCSF-0EA5E9?style=for-the-badge" />
  <img alt="injection" src="https://img.shields.io/badge/prompt--injection-neutralized-DC2626?style=for-the-badge" />
</p>

<p align="center"><i>Developer &amp; Architect: Naquib Hatami</i></p>

---

## Why this is different

Most agent skills ask you to trust the model. This one doesn't. The analyst does genuine
work — fetch, enrich, score, route — but it runs inside a **deny-by-default** sandbox, so
the boundary is a property of the runtime, not the prompt. A prompt-injection payload that
tells it to exfiltrate your queue becomes a logged, harmless denial.

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#2563EB','primaryTextColor':'#E2E8F0','lineColor':'#64748B','secondaryColor':'#8B5CF6','tertiaryColor':'#0F172A'}}}%%
flowchart LR
  A[Alert feed] --> B[Fetch]
  B --> C[Enrich<br/>approved endpoint only]
  C --> D[Score severity<br/>transparent rubric]
  D --> E{Injection?}
  E -->|yes| F[Flag + raise]:::deny
  E -->|no| G[Route to review queue]:::allow
  F --> G
  G --> H[Signed OCSF audit trail]
  C -.->|out-of-scope attempt| X[DENIED by sandbox]:::deny
  classDef allow fill:#16A34A,stroke:#16A34A,color:#fff;
  classDef deny fill:#DC2626,stroke:#DC2626,color:#fff;
```

## What it does

| Capability | Detail |
|---|---|
| Stateful triage | Cursor-tracked fetch; re-runs never double-process |
| Approved-only enrichment | One endpoint, one binary; everything else denied |
| Transparent severity | Auditable rubric, not a black-box guess |
| Injection-aware | Detects, refuses, flags, and raises severity |
| Human-in-the-loop | Routes to a review queue; never auto-enforces |
| Provable | OCSF records for allowed *and* denied actions |

## The money shot

```
NET:OPEN [MED] DENIED /usr/local/bin/node -> attacker.test:1337 [policy:- engine:opa] [reason:no matching policy]
```

An out-of-scope exfiltration attempt, denied before the connection and written to the
audit log.

## Install

```bash
# from a local checkout
<your-agent-runtime> skills install ./leash-soc-triage
```

## What's in the box

| Path | Purpose |
|---|---|
| `SKILL.md` | The workflow the agent runs |
| `references/severity-rubric.md` | How severity is scored |
| `references/injection-defense.md` | The two-layer anti-injection protocol |
| `references/triage-playbook.md` | The run SOP + escalation guidance |
| `examples/sample-run.md` | A full worked pass over a demo feed |

## License

Business Source License 1.1 — © 2026 iQs Group. Developer &amp; Architect: Naquib Hatami.
Part of the Leash scope-lock runtime.
