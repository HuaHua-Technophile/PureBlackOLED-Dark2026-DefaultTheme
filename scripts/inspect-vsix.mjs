import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createHash } from "node:crypto";
import AdmZip from "adm-zip";

const root = path.resolve(import.meta.dirname, "..");
const vsixArgument = process.argv[2];
if (!vsixArgument) {
  throw new Error("Usage: node scripts/inspect-vsix.mjs <path-to-vsix>");
}

const vsixPath = path.resolve(root, vsixArgument);
const zip = new AdmZip(vsixPath);
const entries = zip.getEntries().filter((entry) => !entry.isDirectory);
const names = entries.map((entry) => entry.entryName).sort();
const errors = [];
const required = [
  "extension/package.json",
  "extension/readme.md",
  "extension/changelog.md",
  "extension/LICENSE.txt",
  "extension/THIRD_PARTY_NOTICES.md",
  "extension/assets/icon.png",
  "extension/themes/pure-black-oled-dark-2026-color-theme.json",
  "extension/themes/upstream/2026-dark.json",
  "extension/themes/upstream/dark_modern.json",
  "extension/themes/upstream/dark_plus.json",
  "extension/themes/upstream/dark_vs.json",
  "extension/licenses/vscode-MIT.txt",
];
const forbiddenFragments = [
  "/.git/",
  "/.github/",
  "/.vscode/",
  "/config/",
  "/dist/",
  "/node_modules/",
  "/reports/",
  "/scripts/",
  "/test/",
  "pnpm-lock.yaml",
  ".env",
];

for (const expected of required) {
  if (!names.includes(expected)) {
    errors.push(`Missing packaged file: ${expected}`);
  }
}

for (const name of names) {
  if (forbiddenFragments.some((fragment) => name.includes(fragment))) {
    errors.push(`Forbidden packaged file: ${name}`);
  }
}

function machinePathPattern(parts) {
  const escaped = parts.map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(escaped.join("[\\\\/]+"), "i");
}

const suspiciousPatterns = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\bgithub_pat_[A-Za-z0-9_]+\b/,
  /\bgh[oprsu]_[A-Za-z0-9]{20,}\b/,
  /\bsk-[A-Za-z0-9_-]{20,}\b/,
  machinePathPattern(["C:", "Users", "HuaHua"]),
  machinePathPattern(["E:", "B", "PureBlackOLED-Dark2026-DefaultTheme"]),
];

for (const entry of entries) {
  const bytes = entry.getData();
  if (bytes.includes(0)) {
    continue;
  }
  const text = bytes.toString("utf8");
  for (const pattern of suspiciousPatterns) {
    if (pattern.test(text)) {
      errors.push(`Suspicious content matched ${pattern} in ${entry.entryName}`);
    }
  }
}

const report = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  result: errors.length === 0 ? "pass" : "fail",
  vsix: path.relative(root, vsixPath).replaceAll("\\", "/"),
  sha256: createHash("sha256").update(fs.readFileSync(vsixPath)).digest("hex"),
  fileCount: entries.length,
  compressedBytes: fs.statSync(vsixPath).size,
  files: entries.map((entry) => ({
    path: entry.entryName,
    uncompressedBytes: entry.header.size,
    compressedBytes: entry.header.compressedSize,
  })),
  errors,
};

const reportPath = path.join(root, "reports", "package-contents.json");
fs.mkdirSync(path.dirname(reportPath), { recursive: true });
fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ result: report.result, fileCount: report.fileCount, errors }, null, 2));
if (errors.length > 0) {
  process.exitCode = 1;
}
