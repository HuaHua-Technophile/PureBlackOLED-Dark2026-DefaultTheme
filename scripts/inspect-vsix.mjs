import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createHash } from "node:crypto";
import AdmZip from "adm-zip";
import { root, scanContent } from "./lib/files.mjs";
import manifest from "../package.json" with { type: "json" };

const vsixPath = path.resolve(root, process.argv[2] ?? `dist/${manifest.name}-${manifest.version}.vsix`);
const zip = new AdmZip(vsixPath);
const entries = zip.getEntries().filter((entry) => !entry.isDirectory);
const names = entries.map((entry) => entry.entryName);
const errors = [];
const required = [
  "extension.vsixmanifest",
  "[Content_Types].xml",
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
if (new Set(names).size !== names.length) errors.push("Duplicate archive entries.");
for (const expected of required) {
  if (!names.includes(expected)) {
    errors.push(`Missing packaged file: ${expected}`);
  }
}

for (const name of names) {
  if (!required.includes(name)) {
    errors.push(`Unexpected packaged file: ${name}`);
  }
}

const packaged = JSON.parse(zip.readAsText("extension/package.json") || "{}");
for (const key of ["name", "publisher", "version"]) {
  if (packaged[key] !== manifest[key]) errors.push(`Package mismatch: ${key}`);
}

for (const entry of entries) {
  scanContent(entry.getData(), entry.entryName, errors);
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
