// Prediction: Solana's Lowest Price in the Next 24 Hours
// make.fun program/v1 entry — writes one line to /output/entry.txt.
//
// The call is derived from a real market snapshot taken at build time
// (CoinGecko public API, 8 Dec 2026 ~15:00 UTC / 22:00 WIB):
//   SOL now ~$59.26 | 24h range $58.98–$62.80
//   7-day daily closes: Dec 2 $72.41, Dec 3 $70.46, Dec 4 $68.79,
//   Dec 5 $57.54, Dec 6 $56.57 (7-day low), Dec 7 $61.15, Dec 8 ~$59.16
//   Story: a -16% crash on Dec 4-5, a $56.57 bottom on Dec 6, a dead-cat
//   bounce to $61.15 on Dec 7 that is now fading back toward $59.30.
//
// The call: SOL breaks $0.15 BELOW the Dec 6 crash low — a breakdown,
// not a retest — once the $61.15 bounce fails. That is $56.42, -4.8%
// under the build-time price, anchored on two real levels.
//
// The program is fully deterministic and offline: no fetch, no clock,
// no randomness, no writes outside /output. It runs on Node 22.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// --- Market snapshot (build time, CoinGecko, 8 Dec 2026 ~15:00 UTC) ---
const SNAPSHOT = {
  asOfUtc: "2026-12-08T15:00:00Z",
  priceNow: 59.26, // SOL/USD at build time
  dayLow24h: 58.98, // lowest hourly print, last 24h
  dayHigh24h: 62.8, // highest hourly print, last 24h
  dec6Low: 56.57, // 7-day low: the Dec 6 crash bottom
  dec7BounceHigh: 61.15, // Dec 7 dead-cat bounce high
  crashDropPct: -16, // Dec 4 -> Dec 5 daily-close drop, percent
} as const;

// How far below the crash low the call sits: a real breakdown needs a
// clean break, not a touch. Fifteen cents is decisive on a $56 level
// without inventing a level that does not exist.
const BREAK_BELOW_USD = 0.15;

// The gate allows 1-180 UTF-8 characters, one line, not only whitespace.
const MAX_CHARS = 180;

function roundToCents(value: number): number {
  return Math.round(value * 100) / 100;
}

function formatUsd(value: number): string {
  return `$${value.toFixed(2)}`;
}

// The prediction: the Dec 6 crash low gives way by BREAK_BELOW_USD.
function predictedLow(): number {
  return roundToCents(SNAPSHOT.dec6Low - BREAK_BELOW_USD);
}

function buildLine(): string {
  const low = predictedLow();
  return (
    `${formatUsd(low)} — SOL breaks the Dec 6 crash low ` +
    `(${formatUsd(SNAPSHOT.dec6Low)}) after the ` +
    `${formatUsd(SNAPSHOT.dec7BounceHigh)} dead-cat bounce fails.`
  );
}

function validate(line: string): void {
  if (line.length < 1 || line.length > MAX_CHARS) {
    throw new Error(`entry must be 1-${MAX_CHARS} chars, got ${line.length}`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (!/\$\d+\.\d{2}/.test(line)) {
    throw new Error("entry must name one exact USD price");
  }
}

function main(): void {
  const line = buildLine();
  validate(line);
  // The grader mounts /output; ENTRY_OUTPUT only lets local runs point
  // at a scratch folder. The entry text itself never changes with it.
  const outPath = process.env.ENTRY_OUTPUT ?? "/output/entry.txt";
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, line, "utf8"); // no trailing newline: exact bytes
}

main();
