import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright-core";
import { PNG } from "pngjs";

const root = path.resolve(import.meta.dirname, "..");
function argumentValue(name, fallback) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
}

const port = Number(argumentValue("--port", "9336"));
const codeCli = argumentValue("--code-cli", process.platform === "win32" ? "code.cmd" : "code");
const userDataDirectory = path.resolve(argumentValue(
  "--user-data-dir",
  path.join(root, ".vscode-test", "user-data-1.130-cdp"),
));
const extensionsDirectory = path.resolve(argumentValue(
  "--extensions-dir",
  path.join(root, ".vscode-test", "extensions-1.130"),
));
const vscodeVersion = argumentValue("--vscode-version", "1.130.0");
const vscodeCommit = argumentValue("--vscode-commit", "not-recorded");
const endpoint = `http://127.0.0.1:${port}`;
const screenshotDirectory = path.join(root, "reports", "screenshots");
fs.mkdirSync(screenshotDirectory, { recursive: true });

const browser = await chromium.connectOverCDP(endpoint);
const pages = browser.contexts().flatMap((context) => context.pages());
const page = pages.find((candidate) => candidate.url().startsWith("vscode-file://"));
if (!page) {
  throw new Error(`No VS Code workbench page was found at ${endpoint}.`);
}

await page.bringToFront();
await page.waitForSelector(".monaco-workbench", { timeout: 30_000 });
await page.waitForTimeout(1_500);

async function quickInput() {
  const input = page.locator(".quick-input-widget input").last();
  await input.waitFor({ state: "visible", timeout: 5_000 });
  return input;
}

async function openQuickFile(fileName) {
  await page.keyboard.press("Control+P");
  const input = await quickInput();
  await input.fill(fileName);
  await page.waitForTimeout(450);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(700);
}

async function activeEditorSnapshot(fileName) {
  await openQuickFile(fileName);
  return page.evaluate(() => {
    const activeTab = document.querySelector(".tabs-container .tab.active");
    const editor = document.querySelector(".editor-instance .monaco-editor.focused")
      ?? document.querySelector(".editor-instance .monaco-editor");
    const tokens = [...(editor?.querySelectorAll(".view-lines span") ?? [])]
      .map((element) => ({
        text: element.textContent?.trim() ?? "",
        color: getComputedStyle(element).color,
      }))
      .filter((token) => token.text.length > 0);
    return {
      activeTab: activeTab?.textContent?.trim() ?? null,
      renderedTokenCount: tokens.length,
      distinctTokenColors: [...new Set(tokens.map((token) => token.color))].sort(),
      sampleTokens: tokens.slice(0, 12),
    };
  });
}

function dominantColor(png, box, viewport) {
  const scaleX = png.width / viewport.width;
  const scaleY = png.height / viewport.height;
  const left = Math.max(0, Math.floor((box.x + 4) * scaleX));
  const top = Math.max(0, Math.floor((box.y + 4) * scaleY));
  const right = Math.min(png.width, Math.ceil((box.x + box.width - 4) * scaleX));
  const bottom = Math.min(png.height, Math.ceil((box.y + box.height - 4) * scaleY));
  const counts = new Map();
  let samples = 0;

  for (let y = top; y < bottom; y += 2) {
    for (let x = left; x < right; x += 2) {
      const offset = (y * png.width + x) * 4;
      if (png.data[offset + 3] === 0) {
        continue;
      }
      const hex = `#${png.data[offset].toString(16).padStart(2, "0")}${png.data[offset + 1].toString(16).padStart(2, "0")}${png.data[offset + 2].toString(16).padStart(2, "0")}`;
      counts.set(hex, (counts.get(hex) ?? 0) + 1);
      samples += 1;
    }
  }

  const [color, count] = [...counts.entries()].sort((leftEntry, rightEntry) =>
    rightEntry[1] - leftEntry[1]
  )[0] ?? [null, 0];
  return { color, ratio: samples === 0 ? 0 : count / samples, samples };
}

async function computedBackground(selector) {
  const locator = page.locator(selector).first();
  if ((await locator.count()) === 0 || !(await locator.isVisible())) {
    return { selector, visible: false, background: null, box: null };
  }
  return {
    selector,
    visible: true,
    background: await locator.evaluate((element) => getComputedStyle(element).backgroundColor),
    box: await locator.boundingBox(),
  };
}

function openDiffWithCli(diffBefore, diffAfter) {
  const args = [
    "--user-data-dir", userDataDirectory,
    "--extensions-dir", extensionsDirectory,
    "--reuse-window",
    "--diff", diffBefore, diffAfter,
  ];
  const options = {
    encoding: "utf8",
    timeout: 15_000,
  };

  if (process.platform !== "win32") {
    return spawnSync(codeCli, args, options);
  }

  return spawnSync(
    process.env.ComSpec ?? "cmd.exe",
    ["/d", "/s", "/c", "call", codeCli, ...args],
    options,
  );
}

const expectedBlackVariables = [
  "--vscode-activityBar-background",
  "--vscode-sideBar-background",
  "--vscode-titleBar-activeBackground",
  "--vscode-editor-background",
  "--vscode-editorGutter-background",
  "--vscode-panel-background",
  "--vscode-terminal-background",
  "--vscode-statusBar-background",
  "--vscode-editorGroupHeader-tabsBackground",
  "--vscode-tab-activeBackground",
  "--vscode-menu-background",
  "--vscode-quickInput-background",
  "--vscode-notifications-background",
  "--vscode-editorWidget-background",
  "--vscode-editorSuggestWidget-background",
  "--vscode-editorHoverWidget-background",
];

const themeVariables = await page.evaluate((variableNames) => {
  const workbench = document.querySelector(".monaco-workbench") ?? document.body;
  const styles = getComputedStyle(workbench);
  return Object.fromEntries(
    variableNames.map((name) => [name, styles.getPropertyValue(name).trim()]),
  );
}, expectedBlackVariables);

const languageChecks = [];
for (const fileName of [
  "sample.js",
  "sample.ts",
  "sample.py",
  "sample.html",
  "sample.css",
  "sample.json",
  "sample.md",
]) {
  languageChecks.push({ fileName, ...(await activeEditorSnapshot(fileName)) });
}

await openQuickFile("sample.ts");
try {
  await page.keyboard.press("Control+Backquote");
  await page.waitForTimeout(700);
} catch {
  // The panel fallback below still validates the shared panel and terminal base color.
}
if (!(await page.locator(".part.panel").isVisible().catch(() => false))) {
  await page.keyboard.press("Control+J");
  await page.waitForTimeout(700);
}
if (process.platform === "win32") {
  const terminalInput = page.locator(".terminal-wrapper textarea").first();
  if ((await terminalInput.count()) > 0 && await terminalInput.isVisible()) {
    await terminalInput.focus();
    await page.keyboard.type("function global:prompt { 'PS> ' }; Clear-Host");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(500);
  }
}

const workbenchScreenshotPath = path.join(screenshotDirectory, "workbench.png");
const workbenchScreenshot = await page.screenshot({ path: workbenchScreenshotPath });
const png = PNG.sync.read(workbenchScreenshot);
const viewport = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }));
const surfaces = {};
for (const [name, selector] of Object.entries({
  titleBar: ".part.titlebar",
  activityBar: ".part.activitybar",
  sideBar: ".part.sidebar",
  editor: ".editor-instance",
  panel: ".part.panel",
  statusBar: ".part.statusbar",
})) {
  const surface = await computedBackground(selector);
  surfaces[name] = {
    ...surface,
    dominantScreenshotColor: surface.box
      ? dominantColor(png, surface.box, viewport)
      : null,
  };
}

await page.keyboard.press("Control+P");
const pickerInput = await quickInput();
await pickerInput.fill("sample");
await page.waitForTimeout(450);
const quickInputState = {
  widget: await computedBackground(".quick-input-widget"),
  focusedRow: await computedBackground(".quick-input-list .monaco-list-row.focused"),
};
await page.screenshot({ path: path.join(screenshotDirectory, "quick-input.png") });
await page.keyboard.press("Escape");

let menuState = { opened: false };
const fileMenuButton = page.locator(".menubar-menu-button").first();
if ((await fileMenuButton.count()) > 0) {
  await fileMenuButton.click();
  await page.waitForTimeout(350);
  menuState = { opened: true, menu: await computedBackground(".monaco-menu") };
  await page.screenshot({ path: path.join(screenshotDirectory, "menu.png") });
  await page.keyboard.press("Escape");
}

let notificationSurface = await computedBackground(".notification-toast");
if (!notificationSurface.visible) {
  notificationSurface = await computedBackground(".notification-list-item");
}
const notificationsState = {
  opened: notificationSurface.visible,
  toast: notificationSurface,
};
await page.screenshot({ path: path.join(screenshotDirectory, "notifications.png") });

let diffState = { opened: false };
try {
  const diffBefore = path.join(root, "test", "fixtures", "diff-before.json");
  const diffAfter = path.join(root, "test", "fixtures", "diff-after.json");
  const cliResult = openDiffWithCli(diffBefore, diffAfter);
  if (cliResult.error || cliResult.status !== 0) {
    throw new Error(
      cliResult.error?.message
      ?? cliResult.stderr?.trim()
      ?? `VS Code CLI exited with status ${cliResult.status}`,
    );
  }
  await page.waitForSelector(".monaco-diff-editor", { timeout: 12_000 });
  await page.waitForTimeout(600);
  diffState = await page.evaluate(() => {
    const workbench = document.querySelector(".monaco-workbench") ?? document.body;
    const styles = getComputedStyle(workbench);
    return {
      opened: true,
      insertedLineBackground: styles
        .getPropertyValue("--vscode-diffEditor-insertedLineBackground").trim(),
      removedLineBackground: styles
        .getPropertyValue("--vscode-diffEditor-removedLineBackground").trim(),
    };
  });
  await page.screenshot({ path: path.join(screenshotDirectory, "diff.png") });
} catch (error) {
  diffState = { opened: false, error: error.message };
}

const blackValues = new Set(["#000000", "rgb(0, 0, 0)", "rgba(0, 0, 0, 1)"]);
const failures = [];
for (const [name, value] of Object.entries(themeVariables)) {
  if (!blackValues.has(value.toLowerCase())) {
    failures.push(`theme variable ${name}=${value}`);
  }
}
for (const check of languageChecks) {
  if (check.renderedTokenCount === 0 || check.distinctTokenColors.length < 2) {
    failures.push(`syntax tokens were not visibly colored in ${check.fileName}`);
  }
}
for (const [name, surface] of Object.entries(surfaces)) {
  if (!surface.visible) {
    failures.push(`surface ${name} was not visible`);
  } else if (surface.dominantScreenshotColor?.color !== "#000000") {
    failures.push(`surface ${name} was not predominantly pure black in the screenshot`);
  }
}
if (!quickInputState.widget.visible
  || !blackValues.has((quickInputState.widget.background ?? "").toLowerCase())) {
  failures.push("quick input base surface was not visibly pure black");
}
if (quickInputState.focusedRow.visible
  && blackValues.has((quickInputState.focusedRow.background ?? "").toLowerCase())) {
  failures.push("quick input focused row lost its functional background");
}
if (!menuState.opened) {
  failures.push("menu did not open");
}
if (!notificationsState.opened) {
  failures.push("notification center did not open");
}
if (!diffState.opened) {
  failures.push("Diff editor did not open");
} else if (blackValues.has(diffState.insertedLineBackground.toLowerCase())
  || blackValues.has(diffState.removedLineBackground.toLowerCase())) {
  failures.push("Diff semantic backgrounds became black");
}

const screenshotNames = [
  "workbench.png",
  "quick-input.png",
  "menu.png",
  "notifications.png",
  "diff.png",
].filter((fileName) => fs.existsSync(path.join(screenshotDirectory, fileName)));
const report = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  result: failures.length === 0 ? "pass" : "fail",
  runtime: {
    vscodeVersion,
    vscodeCommit,
    endpoint,
    pageTitle: await page.title(),
    pageProtocol: new URL(page.url()).protocol,
    viewport,
  },
  themeVariables,
  languageChecks,
  surfaces,
  quickInput: quickInputState,
  menu: menuState,
  notifications: notificationsState,
  diff: diffState,
  screenshots: screenshotNames.map((fileName) => `reports/screenshots/${fileName}`),
  failures,
};

const reportPath = path.join(root, "reports", "visual-validation.json");
fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
const markdown = `# Visual Validation

- Result: **${report.result.toUpperCase()}**
- VS Code: \`${report.runtime.vscodeVersion}\`
- Source commit: \`${report.runtime.vscodeCommit}\`
- Theme variables verified as pure black: \`${Object.keys(report.themeVariables).length}\`
- Language fixtures with visible token colors: \`${report.languageChecks.length}\`
- Workbench surfaces sampled from screenshots: \`${Object.keys(report.surfaces).length}\`
- Failures: \`${report.failures.length}\`

## Preserved functional states

- Quick-input focused row: \`${report.quickInput.focusedRow.background}\`
- Diff inserted-line background: \`${report.diff.insertedLineBackground}\`
- Diff removed-line background: \`${report.diff.removedLineBackground}\`

## Screenshots

${report.screenshots.map((screenshot) => `- [\`${path.basename(screenshot)}\`](screenshots/${path.basename(screenshot)})`).join("\n")}

The machine-readable evidence is in [\`visual-validation.json\`](visual-validation.json).
`;
fs.writeFileSync(path.join(root, "reports", "visual-validation.md"), markdown);
console.log(JSON.stringify({
  result: report.result,
  languageFiles: languageChecks.length,
  surfaces: Object.keys(surfaces).length,
  screenshots: report.screenshots.length,
  failures,
}, null, 2));

if (failures.length > 0) {
  process.exit(1);
}
process.exit(0);
