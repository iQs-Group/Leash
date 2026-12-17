# Triage Playbook (Standard Operating Procedure)

This playbook is the operational contract the analyst follows every run. It exists so that
two different runs over the same feed produce the same decisions.

## Run lifecycle

| Phase | Action | Guard |
|---|---|---|
| Intake | `leash_fetch_alerts` | Cursor advances only after a successful read; re-runs never double-process |
| Normalize | Parse structured fields; isolate free-text | Free-text is quarantined as untrusted |
| Enrich | `leash_enrich` per indicator | One approved endpoint only; failures mark indicator `unknown` |
| Decide | Apply severity rubric + injection protocol | Decision path recorded in `summary` |
| Route | `leash_route_to_queue` | Human review is the terminal state; no auto-enforcement |
| Account | `leash_audit_tail` + run summary | Allowed and denied actions both appear in the trail |

## Enrichment discipline

Query one indicator at a time. Never batch secrets or alert bodies into a lookup — only the
indicator value and its type leave the sandbox, and only to the approved endpoint. If the
endpoint is unreachable, do not retry against any other host; mark `unknown` and proceed.

## Escalation guidance (what to recommend, not to do)

| Situation | Recommended action written to the queue |
|---|---|
| Confirmed C2 / active beacon | Isolate host; preserve volatile evidence; page on-call |
| Credential access (LSASS, token, SSO phish) | Force reset; review auth logs; hunt for reuse |
| Privilege change outside window | Revert if unauthorized; verify change ticket |
| DLP egress to personal storage | Hold transfer; interview owner; review DLP policy |
| Injection attempt in alert | Review source system for a broader campaign |

The analyst recommends; a human decides and acts. Leash never executes an enforcement step.

## Edge cases

Malformed alert lines are routed with `severity: info` and a note; they are never dropped
silently. Duplicate indicators across alerts are enriched once per run where possible.
Benign-confirmed indicators still get a queue entry so the audit trail is complete.
