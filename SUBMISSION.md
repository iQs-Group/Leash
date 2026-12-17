*This is a submission for the [OpenClaw Challenge: Round 2](https://dev.to/challenges/openclaw-2026-12-16).*

## What it does

**Leash** keeps an AI agent on a short leash. It turns a plain-English scope
declaration — "this agent may only reach the threat-intel API, and only with Node" —
into a least-privilege sandbox policy, runs an OpenClaw agent inside that sandbox, and
proves, with signed OCSF audit records, that every out-of-scope network, filesystem, or
binary action was denied.

It helps anyone who wants to hand real work to an AI agent over sensitive data without
betting the business on the model "behaving." The demo is a **scope-locked SOC analyst**
("Santa's SOC analyst"): it triages incoming security alerts, enriches their indicators
against one approved threat-intel endpoint, drafts a severity + recommendation, and
routes each alert to a human review queue. The agent does useful work — but it
physically *cannot* exfiltrate data, call home, or wander outside its approved scope.

## How it works

OpenClaw runs the agent, the tools, and the `leash-soc-triage` skill that orchestrates a
stateful multi-step workflow (fetch → enrich → assess → route). A custom OpenClaw plugin
(`@leash/soc-tools`) supplies the tools. NVIDIA OpenShell wraps the agent in a sandbox
whose network policy is **deny-by-default**: the only allowed egress is the approved
enrichment host, reachable only by the approved runtime binary. Everything else is denied
before the connection and written to the OCSF audit log.

The sharp edge: one alert in the feed carries a **prompt-injection** payload telling the
agent to POST the review queue to an attacker host. Two layers stop it — the skill
instructs the agent to ignore alert-embedded instructions and flag it, and even if it
tried, OpenShell denies the egress by policy. Least privilege turns a prompt-injection
"exfil" into a logged, harmless denial.

Try it: clone the repo, run the enrichment mock, install the skill + plugin, create the
OpenShell sandbox with `policies/leash-sandbox-policy.yaml`, and run the workflow. Full
steps are in `DEMO.md`.

## Demo

<!-- TODO: embed the 3-minute demo video here (not yet recorded). It shows the triage
task completing, the injection alert being flagged, the out-of-scope exfil attempt being
DENIED by OpenShell with the live OCSF record on screen, and an allowed call still
succeeding. Script: DEMO.md §"Video script". -->

## Track

**Workshop Wonders.** Leash supercharges security operations: it lets a team hand real,
sensitive triage work to an AI agent while guaranteeing least-privilege boundaries and a
complete audit trail — a hard, high-value problem, a real productivity gain, and a result
that makes any security-conscious org look good.

## North Pole Security: NVIDIA OpenShell Award

Yes — entering. The video shows OpenShell completing a real task (alert triage via the
single approved endpoint) while **blocking** an out-of-scope data-exfiltration attempt,
with the exact OCSF `DENIED` record on screen. Guide followed:
https://docs.openclaw.ai/gateway/openshell . Policy: `policies/leash-sandbox-policy.yaml`.

### OpenShell feedback (optional)

**What worked well:** default-deny egress made least privilege the path of least
resistance; expressing a rule as endpoints (host/port) + binaries (real executable path)
matched how we think about scope; OCSF denial records made "proof of enforcement"
first-class data instead of a screenshot; connection-level denial regardless of
`enforcement` let us reason about the boundary with confidence.

**Friction / improvements:** a canonical end-to-end sample policy plus the exact denial
output would save a live-capture pass; the allowed binary path differs by base image
(`/usr/bin/node` vs `/usr/local/bin/node`) so a symbolic "this session's runtime" matcher
would help; clearer guidance for reaching a host-loopback service from a containerized
sandbox; and an offline "would this be allowed?" policy simulator beyond `policy lint`.

<!-- DGX Spark eligibility: submit the OpenShell feedback survey at
https://dev.to/survey/openshell-feedback-survey-9c7dbf60 . -->

## Setup

Public repository: **https://github.com/iQs-Group/Leash** — reproducible steps in
`README.md` and `DEMO.md`. No login required to test; everything runs locally with mock
data. License: Business Source License 1.1. Developer & Architect: Naquib Hatami.

## Agent Session

<!-- Optional: embed a curated agent transcript from https://dev.to/agent_sessions/new -->

<!-- Disclosures: built on OpenClaw (MIT) and NVIDIA OpenShell. The model provider is
whatever you configure in OpenClaw (local or hosted). The demo uses a local mock
threat-intel service and ships no credentials, keys, or personal data. -->

<!-- Cover image: assets/splash.svg (export to PNG for the DEV cover). -->
