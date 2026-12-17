# OpenShell Feedback (draft for the DGX Spark eligibility survey)

Survey: https://dev.to/survey/openshell-feedback-survey-9c7dbf60
(Required to be eligible for the NVIDIA DGX Spark. Submit the actual survey; this file
is our prepared answers.)

## What worked particularly well

- **Default-deny egress is the right default.** A sandbox that denies every outbound
  connection unless a rule allows it made "least privilege" the path of least resistance
  rather than an afterthought. Expressing a rule as `endpoints` (host/port) + `binaries`
  (real executable path) matched how we think about scope: *who* may talk to *what*.
- **OCSF audit records.** Getting denials as structured OCSF events (plus a readable
  shorthand log line) meant our "proof of enforcement" was first-class data, not a
  screen-scrape. `ocsf_json_enabled` per-sandbox was easy to toggle for the demo.
- **Connection-level denial regardless of `enforcement`.** Knowing an unmatched host is
  blocked at the transport layer — not merely audited — let us reason about the security
  boundary with confidence.
- **Binary-path matching.** Scoping egress to a specific runtime binary (not just a host)
  stopped a whole class of "swap the tool" bypasses.

## Where we hit friction / what we'd like improved

- **Policy authoring examples.** The policy *schema* is documented, but a canonical,
  end-to-end sample policy YAML plus the exact denial output for a copy-paste scenario
  would have saved us a live capture pass. We had to run a sandbox to see the real
  `DENIED` wording.
- **Binary path portability.** The allowed binary path differs by base image
  (`/usr/bin/node` vs `/usr/local/bin/node`). A documented way to match "the session's
  Node runtime" symbolically, or a resolver, would reduce per-image policy edits.
- **Host-loopback from a container sandbox.** Reaching a host-side service on
  `127.0.0.1` from inside a containerized sandbox needed care; clearer guidance on the
  recommended pattern (host gateway address vs. in-sandbox service) would help.
- **A one-command "explain this denial"** that maps a denied connection back to the
  missing rule (it hints at the binary/endpoint already) would make demos and debugging
  faster.
- **An offline policy simulator** ("would this request be allowed?") beyond `policy lint`
  would let us unit-test scope without spinning a sandbox.

## Would we use it in production

Yes — the enforcement model and audit output are exactly what an AI-agent deployment
needs. With richer policy tooling (simulator, portable binary matching) it becomes a
drop-in least-privilege layer for any agent runtime.
