import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { loadTheme, readJsonc } from "./lib/theme.mjs";

const root = path.resolve(import.meta.dirname, "..");
const overlayPath = path.join(
  root,
  "themes",
  "pure-black-oled-dark-2026-color-theme.json",
);
const upstreamPath = path.join(root, "themes", "upstream", "2026-dark.json");
const policy = JSON.parse(
  fs.readFileSync(path.join(root, "config", "background-overrides.json"), "utf8"),
);
const upstreamConfig = JSON.parse(
  fs.readFileSync(path.join(root, "config", "upstream.json"), "utf8"),
);
const overlaySource = readJsonc(overlayPath);
const upstream = loadTheme(upstreamPath);
const oled = loadTheme(overlayPath);
const allowlist = new Map(policy.rules.map((rule) => [rule.id, rule]));

function stableHash(value) {
  return crypto.createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

function same(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}

const unexpectedDifferences = [];
const overriddenBackgroundRules = [];
const identicalColorRules = [];
const specialHandling = [];
const allColorIds = [...new Set([...Object.keys(upstream.colors), ...Object.keys(oled.colors)])].sort();

for (const id of allColorIds) {
  const officialValue = upstream.colors[id];
  const oledValue = oled.colors[id];
  if (officialValue === oledValue) {
    identicalColorRules.push({ id, value: officialValue });
    continue;
  }

  const allowed = allowlist.get(id);
  if (!allowed || oledValue !== policy.color) {
    unexpectedDifferences.push({ id, officialValue, oledValue });
    continue;
  }

  if (officialValue === undefined) {
    specialHandling.push({ id, reason: "Override is not explicit in the upstream theme chain." });
  }

  overriddenBackgroundRules.push({
    id,
    category: allowed.category,
    officialValue,
    oledValue,
    rationale: allowed.rationale,
  });
}

for (const [id] of allowlist) {
  if (overlaySource.colors?.[id] !== policy.color) {
    unexpectedDifferences.push({
      id,
      issue: `Allowlisted rule is missing from the overlay or is not ${policy.color}.`,
    });
  }
}

for (const id of Object.keys(overlaySource.colors ?? {})) {
  if (!allowlist.has(id)) {
    unexpectedDifferences.push({ id, issue: "Overlay rule is not allowlisted." });
  }
}

const tokenColorsIdentical = same(upstream.tokenColors, oled.tokenColors);
const semanticTokenColorsIdentical = same(
  upstream.semanticTokenColors,
  oled.semanticTokenColors,
);
const semanticHighlightingIdentical =
  upstream.semanticHighlighting === oled.semanticHighlighting;

if (!tokenColorsIdentical) {
  unexpectedDifferences.push({ issue: "Resolved TextMate tokenColors differ." });
}
if (!semanticTokenColorsIdentical) {
  unexpectedDifferences.push({ issue: "Resolved semanticTokenColors differ." });
}
if (!semanticHighlightingIdentical) {
  unexpectedDifferences.push({ issue: "semanticHighlighting differs." });
}
if (Object.hasOwn(overlaySource, "tokenColors")) {
  unexpectedDifferences.push({ issue: "Overlay must not define tokenColors." });
}
if (Object.hasOwn(overlaySource, "semanticTokenColors")) {
  unexpectedDifferences.push({ issue: "Overlay must not define semanticTokenColors." });
}

const preservedFunctionalBackgroundRules = Object.entries(upstream.colors)
  .filter(([id]) => /background/i.test(id) && !allowlist.has(id))
  .map(([id, value]) => ({ id, value }))
  .sort((left, right) => left.id.localeCompare(right.id));

const report = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  result: unexpectedDifferences.length === 0 ? "pass" : "fail",
  baseline: {
    vscodeVersion: upstreamConfig.vscodeVersion,
    commit: upstreamConfig.commit,
    sourcePath: upstreamConfig.theme.entrySourcePath,
    themeId: upstreamConfig.theme.id,
    includeChain: upstream.sources.map((source) =>
      path.relative(root, source).replaceAll("\\", "/"),
    ),
  },
  inheritance: {
    runtimeCrossExtensionInheritanceSupported: false,
    strategy: "Vendored upstream chain pinned by commit and SHA-256, included locally by the OLED overlay.",
  },
  summary: {
    resolvedOfficialColorRules: Object.keys(upstream.colors).length,
    identicalColorRules: identicalColorRules.length,
    overriddenBackgroundRules: overriddenBackgroundRules.length,
    preservedFunctionalBackgroundRules: preservedFunctionalBackgroundRules.length,
    resolvedTextMateRules: upstream.tokenColors.length,
    resolvedSemanticTokenRules: Object.keys(upstream.semanticTokenColors).length,
    specialHandlingRules: specialHandling.length,
    unexpectedDifferences: unexpectedDifferences.length,
  },
  syntaxAndSemantics: {
    tokenColorsIdentical,
    tokenColorsSha256: stableHash(upstream.tokenColors),
    semanticTokenColorsIdentical,
    semanticTokenColorsSha256: stableHash(upstream.semanticTokenColors),
    semanticHighlightingIdentical,
    semanticHighlighting: oled.semanticHighlighting,
  },
  overriddenBackgroundRules,
  identicalColorRules,
  preservedFunctionalBackgroundRules,
  specialHandling,
  unexpectedDifferences,
};

if (process.argv.includes("--write")) {
  const reportPath = path.join(root, "reports", "theme-diff-audit.json");
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  console.log(`Wrote ${path.relative(root, reportPath)}.`);
}

console.log(JSON.stringify(report.summary, null, 2));
if (unexpectedDifferences.length > 0) {
  console.error(JSON.stringify(unexpectedDifferences, null, 2));
  process.exitCode = 1;
}
