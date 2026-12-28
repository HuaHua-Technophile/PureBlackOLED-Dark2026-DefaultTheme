import fs from "node:fs";
import path from "node:path";
import { readJsonc } from "./lib/theme.mjs";
import { projectFiles, root } from "./lib/files.mjs";

let count = 0;
for (const filePath of projectFiles()) {
  if (!filePath.endsWith(".json")) continue;
  count++;
  const relativePath = path.relative(root, filePath).replaceAll("\\", "/");
  if (relativePath.startsWith("themes/upstream/")) {
    readJsonc(filePath);
  } else {
    JSON.parse(fs.readFileSync(filePath, "utf8"));
  }
  console.log(`valid ${relativePath}`);
}

console.log(`Validated ${count} JSON/JSONC files.`);
