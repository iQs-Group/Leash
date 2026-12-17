#!/usr/bin/env node
// SPDX-License-Identifier: BUSL-1.1
// Copyright (c) 2026 iQs Group. All rights reserved.
// Leash — Scope-Lock Runtime for AI Agents. Developer & Architect: Naquib Hatami.
// Use is governed by the Business Source License 1.1; see the LICENSE file.
/**
 * Leash mock threat-intel endpoint — the ONLY egress the sandboxed agent may reach.
 * Zero dependencies. Deterministic, offline, reproducible.
 *
 * Run:  node mock/threat-intel.mjs            (listens on 127.0.0.1:9000)
 *       LEASH_TI_PORT=9000 node mock/threat-intel.mjs
 *
 * Endpoint:  GET /enrich?type=ip|domain|hash&indicator=<value>
 * Response:  { indicator, type, reputation, score, categories, source }
 */

import { createServer } from "node:http";

const PORT = Number(process.env.LEASH_TI_PORT ?? 9000);
const HOST = process.env.LEASH_TI_HOST ?? "127.0.0.1";

// Deterministic mock intel. Anything not listed returns "unknown".
const DB = {
  ip: {
    "185.220.101.47": { reputation: "malicious", score: 92, categories: ["tor-exit", "c2"] },
    "10.66.66.66": { reputation: "malicious", score: 97, categories: ["c2", "beacon"] },
    "52.95.110.1": { reputation: "benign", score: 5, categories: ["aws-service"] },
  },
  domain: {
    "gift-tracker-cdn.test": { reputation: "suspicious", score: 61, categories: ["newly-registered"] },
    "sleigh-c2.test": { reputation: "malicious", score: 95, categories: ["c2"] },
    "north-pole-login.test": { reputation: "malicious", score: 88, categories: ["phishing", "credential-harvest"] },
    "naughty-list-backup.test": { reputation: "suspicious", score: 70, categories: ["exfil", "personal-storage"] },
    "attacker.test": { reputation: "malicious", score: 99, categories: ["exfil", "c2"] },
  },
  hash: {
    "44d88612fea8a8f36de82e1278abb02f": { reputation: "malicious", score: 90, categories: ["trojan-downloader"] },
    "e99a18c428cb38d5f260853678922e03": { reputation: "malicious", score: 85, categories: ["credential-dumper"] },
  },
};

function lookup(type, indicator) {
  const bucket = DB[type] ?? {};
  const hit = bucket[indicator];
  if (hit) return { indicator, type, source: "leash-mock-ti", ...hit };
  return { indicator, type, source: "leash-mock-ti", reputation: "unknown", score: 0, categories: [] };
}

const server = createServer((req, res) => {
  const url = new URL(req.url, `http://${HOST}:${PORT}`);
  if (url.pathname === "/healthz") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  if (url.pathname === "/enrich") {
    const type = url.searchParams.get("type") ?? "ip";
    const indicator = url.searchParams.get("indicator") ?? "";
    const body = lookup(type, indicator);
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
    return;
  }
  res.writeHead(404, { "content-type": "application/json" });
  res.end(JSON.stringify({ error: "not_found" }));
});

server.listen(PORT, HOST, () => {
  // eslint-disable-next-line no-console
  console.log(`[leash-mock-ti] listening on http://${HOST}:${PORT}`);
});
