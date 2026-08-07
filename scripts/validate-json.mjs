import fs from "node:fs";
import path from "node:path";
import { readJsonc } from "./lib/theme.mjs";

const root = path.resolve(import.meta.dirname, "..");
const excluded = new Set([".git", ".vscode-test", "dist", "node_modules"]);
const jsonFiles = [];

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (excluded.has(entry.name)) {
      continue;
    }

    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath);
    } else if (entry.name.endsWith(".json")) {
      jsonFiles.push(fullPath);
    }
  }
}

walk(root);

for (const filePath of jsonFiles) {
  readJsonc(filePath);
  const relativePath = path.relative(root, filePath).replaceAll("\\", "/");
  if (!relativePath.startsWith("themes/upstream/")) {
    JSON.parse(fs.readFileSync(filePath, "utf8"));
  }
  console.log(`valid ${relativePath}`);
}

console.log(`Validated ${jsonFiles.length} JSON/JSONC files.`);
