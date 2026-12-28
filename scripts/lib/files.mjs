import fs from "node:fs";
import path from "node:path";

export const root = path.resolve(import.meta.dirname, "../..");
const ignoredDirectories = new Set([".git", ".vscode-test", "dist", "node_modules"]);
function machinePathPattern(parts) {
  const escaped = parts.map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(escaped.join("[\\\\/]+"), "i");
}

const secretPatterns = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\bgithub_pat_[A-Za-z0-9_]+\b/,
  /\bgh[oprsu]_[A-Za-z0-9]{20,}\b/,
  /\bsk-[A-Za-z0-9_-]{20,}\b/,
  machinePathPattern(["C:", "Users", "HuaHua"]),
  machinePathPattern(["E:", "B", "PureBlackOLED-Dark2026-DefaultTheme"]),
];

export function* projectFiles(directory = root) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (ignoredDirectories.has(entry.name)) continue;
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) yield* projectFiles(file);
    else yield file;
  }
}

export function scanContent(bytes, name, errors) {
  if (bytes.includes(0)) return;
  const text = bytes.toString("utf8");
  for (const pattern of secretPatterns) {
    if (pattern.test(text)) {
      errors.push(`Sensitive or machine-specific content matched ${pattern} in ${name}`);
    }
  }
}
