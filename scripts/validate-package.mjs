import fs from "node:fs";
import path from "node:path";
import { readJsonc } from "./lib/theme.mjs";
import { projectFiles, root, scanContent } from "./lib/files.mjs";

const manifest = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const policy = JSON.parse(
  fs.readFileSync(path.join(root, "config", "background-overrides.json"), "utf8"),
);
const requiredFiles = [
  "package.json",
  "README.md",
  "CHANGELOG.md",
  "LICENSE",
  "THIRD_PARTY_NOTICES.md",
  ".vscodeignore",
  "assets/icon.png",
  "themes/pure-black-oled-dark-2026-color-theme.json",
  "themes/upstream/2026-dark.json",
  "themes/upstream/dark_modern.json",
  "themes/upstream/dark_plus.json",
  "themes/upstream/dark_vs.json",
  "licenses/vscode-MIT.txt",
];

const errors = [];
for (const relativePath of requiredFiles) {
  if (!fs.existsSync(path.join(root, relativePath))) {
    errors.push(`Missing required file: ${relativePath}`);
  }
}

if (!/^[a-z0-9][a-z0-9-]*$/.test(manifest.name)) {
  errors.push("package.json name must be lowercase and hyphen-safe.");
}
if (manifest.categories?.length !== 1 || manifest.categories[0] !== "Themes") {
  errors.push("The extension must use the Themes category.");
}
if ((manifest.keywords?.length ?? 0) > 30) {
  errors.push("Marketplace allows at most 30 keywords.");
}
if (manifest.main || manifest.browser || manifest.activationEvents) {
  errors.push("A declarative theme must not contain runtime entry points or activation events.");
}
if (manifest.dependencies && Object.keys(manifest.dependencies).length > 0) {
  errors.push("A declarative theme must not contain runtime dependencies.");
}
if (!manifest.repository?.url?.startsWith("https://github.com/")) {
  errors.push("A public GitHub repository URL is required.");
}

const contribution = manifest.contributes?.themes?.[0];
if (!contribution || manifest.contributes.themes.length !== 1) {
  errors.push("Exactly one color theme contribution is required.");
} else {
  if (contribution.uiTheme !== "vs-dark") {
    errors.push("The theme contribution must use uiTheme vs-dark.");
  }

  const themePath = path.join(root, contribution.path);
  if (!fs.existsSync(themePath)) {
    errors.push(`Theme contribution path does not exist: ${contribution.path}`);
  } else {
    const theme = readJsonc(themePath);
    const expectedIds = policy.rules.map((rule) => rule.id).sort();
    const actualIds = Object.keys(theme.colors ?? {}).sort();
    if (JSON.stringify(expectedIds) !== JSON.stringify(actualIds)) {
      errors.push("Theme override keys do not exactly match the reviewed allowlist.");
    }
    for (const [id, value] of Object.entries(theme.colors ?? {})) {
      if (value !== policy.color) {
        errors.push(`${id} must be ${policy.color}, got ${value}.`);
      }
    }
    if (Object.hasOwn(theme, "tokenColors") || Object.hasOwn(theme, "semanticTokenColors")) {
      errors.push("The OLED overlay must inherit syntax and semantic rules unchanged.");
    }
  }
}

const forbiddenNames = [/^\.env(?:\.|$)/i, /npm-debug\.log/i, /pnpm-debug\.log/i];

for (const file of projectFiles()) {
  const name = path.relative(root, file).replaceAll("\\", "/");
  if (forbiddenNames.some((pattern) => pattern.test(path.basename(file)))) {
    errors.push(`Forbidden file: ${name}`);
  }
  scanContent(fs.readFileSync(file), name, errors);
}

if (errors.length > 0) {
  for (const error of errors) {
    console.error(`ERROR ${error}`);
  }
  process.exitCode = 1;
} else {
  console.log("Package structure, declarative-only policy, allowlist, and secret scan passed.");
}
