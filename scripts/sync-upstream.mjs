import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = path.resolve(import.meta.dirname, "..");
const config = JSON.parse(
  await fs.readFile(path.join(root, "config", "upstream.json"), "utf8"),
);
const mode = process.argv.includes("--write") ? "write" : "check";
const rawBase = `https://raw.githubusercontent.com/microsoft/vscode/${config.commit}`;

function sha256(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

async function download(sourcePath) {
  const url = `${rawBase}/${sourcePath}`;
  let lastError;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { "User-Agent": "PureBlackOLED-Dark2026-DefaultTheme sync script" },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      lastError = error;
      if (attempt < 3) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 500));
      }
    }
  }

  throw new Error(`Download failed after 3 attempts: ${sourcePath}`, {
    cause: lastError,
  });
}

for (const file of config.files) {
  const remote = await download(file.sourcePath);
  const remoteHash = sha256(remote);
  if (remoteHash !== file.sha256) {
    throw new Error(
      `Pinned hash mismatch for ${file.sourcePath}: expected ${file.sha256}, got ${remoteHash}`,
    );
  }

  const localPath = path.join(root, file.localPath);
  if (mode === "write") {
    await fs.mkdir(path.dirname(localPath), { recursive: true });
    await fs.writeFile(localPath, remote);
  }

  let local;
  try {
    local = await fs.readFile(localPath);
  } catch {
    throw new Error(`Missing vendored file: ${file.localPath}. Run pnpm sync:update.`);
  }

  const localHash = sha256(local);
  if (localHash !== file.sha256) {
    throw new Error(
      `Local hash mismatch for ${file.localPath}: expected ${file.sha256}, got ${localHash}`,
    );
  }

  console.log(`${mode === "write" ? "synced" : "verified"} ${file.localPath}`);
}

console.log(`VS Code ${config.vscodeVersion} @ ${config.commit} is pinned and verified.`);
