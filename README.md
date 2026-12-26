<p align="center">
  <a href="https://huahua-technophile.github.io/PureBlackOLED-Dark2026-DefaultTheme/"><img src="https://cdn.jsdelivr.net/gh/HuaHua-Technophile/PureBlackOLED-Dark2026-DefaultTheme@main/docs/showcase/banner.jpg" alt="PureBlackOLED, a pure-black workbench theme based on VS Code Dark 2026" width="1200"></a>
</p>

<h1 align="center"><a name="pureblackoled-for-vs-code"></a><a name="-pureblackoled-for-vs-code"></a><a name="-oled-black"></a>🌑 OLED Black</h1>

<div align="center">
  <a href="#guide-4"><img alt="VS Code" src="https://img.shields.io/badge/VS%20Code-6252ac?style=flat-square"></a>
  <a href="#guide-1"><img alt="OLED Black" src="https://img.shields.io/badge/OLED%20Black-087c90?style=flat-square"></a>
  <a href="#guide-5"><img alt="Dark 2026" src="https://img.shields.io/badge/Dark%202026-7250bd?style=flat-square"></a>
</div>

<div align="center">

**PureBlackOLED** brings true black to VS Code while keeping Dark 2026’s syntax, search, and diff colors.

</div>

<p align="center">
  <a href="https://marketplace.visualstudio.com/items?itemName=HuaHua-Technophile.pureblackoled-dark2026-defaulttheme"><strong>Marketplace</strong></a> · <a href="https://github.com/HuaHua-Technophile/PureBlackOLED-Dark2026-DefaultTheme/releases/download/v1.0.0/pureblackoled-dark2026-defaulttheme-1.0.0.vsix">VSIX</a><br>
  <a href="#see-the-theme-in-use">Screenshots</a> · <a href="#try-both-themes-in-the-same-window">Compare</a> · <a href="https://huahua-technophile.github.io/PureBlackOLED-Dark2026-DefaultTheme/">Project site</a>
</p>

<a name="see-the-theme-in-use"></a>

<a name="guide-1"></a>

## 🖼️ See the theme in use

<div align="center">

[![The Visual Studio Code workbench with a pure-black editor, Explorer, and terminal and colored TypeScript syntax](https://cdn.jsdelivr.net/gh/HuaHua-Technophile/PureBlackOLED-Dark2026-DefaultTheme@main/docs/showcase/workbench.png)](https://cdn.jsdelivr.net/gh/HuaHua-Technophile/PureBlackOLED-Dark2026-DefaultTheme@main/reports/screenshots/workbench.png)

</div>

<div align="center">

This detail comes from the project’s VS Code test workspace, captured with PureBlackOLED active. Click it for the original, including the full editor and terminal.

</div>

The theme sets 33 workbench backgrounds to pure black (`#000000`). **See the difference with one file open.** The screenshots below show a real VS Code test workspace. The editor, Explorer, and terminal are the darkest surfaces. The close-ups below show how red, green, and blue highlights still show through.

<div align="center">

[![Side-by-side crops from the test workspace. The Git diff retains red removals and green additions. Quick Input retains the blue selected row.](https://cdn.jsdelivr.net/gh/HuaHua-Technophile/PureBlackOLED-Dark2026-DefaultTheme@main/docs/showcase/theme-state-details.jpg)](https://cdn.jsdelivr.net/gh/HuaHua-Technophile/PureBlackOLED-Dark2026-DefaultTheme@main/docs/showcase/theme-state-details.jpg)

</div>

<div align="center">

In the full screenshots, inspect [the Git diff](https://cdn.jsdelivr.net/gh/HuaHua-Technophile/PureBlackOLED-Dark2026-DefaultTheme@main/reports/screenshots/diff.png) for additions and removals, or [Quick Input](https://cdn.jsdelivr.net/gh/HuaHua-Technophile/PureBlackOLED-Dark2026-DefaultTheme@main/reports/screenshots/quick-input.png) for the blue selected row.

</div>

<a name="try-both-themes-in-the-same-window"></a>

## 🎨 Try both themes in the same window

1. Open [the visual test workspace](test/visual.code-workspace) and a language fixture. Switch between Dark 2026 and PureBlackOLED in **Preferences: Color Theme**, keeping the same file and window layout. Focus on the editor canvas, Explorer, and terminal first.
2. Select a few symbols, then search for one of them. The syntax and the selection and match highlights should still be distinguishable against the black canvas.
3. Open the Git diff fixture shown above, then use Quick Open. Check that additions, removals, and the selected result are still visible.

| If you are trying to check | Open |
| --- | --- |
| The active theme or a workspace-level override | **Preferences: Color Theme** and workbench.colorCustomizations in settings |
| Exactly which backgrounds change | [Background allowlist](config/background-overrides.json) |
| The upstream Dark 2026 version used to build this extension | [Pinned baseline](config/upstream.json) |

<a name="what-changes"></a>

## 🎛️ What changes

| Area | Set to pure black | Kept from Dark 2026 |
| --- | --- | --- |
| Editor | Canvas, gutter, sticky scroll, and widget base surfaces | Syntax and semantic token colors, current line, diagnostics, selections, and search matches |
| Navigation | Side bars, tab backgrounds, breadcrumbs, and activity bar | Text, icons, borders, focus indicators, and the active tab's top border |
| Panels and popups | Terminal, panel, menus, quick input, and notification base backgrounds | Hover and selected items, buttons, badges, Git indicators, and diff colors |

The [background allowlist](config/background-overrides.json) documents each changed color. The [resolved-theme audit](reports/theme-diff-audit.json) recorded 33 approved overrides and no unexpected differences.

<a name="install"></a>

<a name="guide-4"></a>

## 📦 Install

Use **VS Code 1.130.0 or a later 1.x release**. Version 1.132.0 in the audit identifies the VS Code source used as the color baseline.

1. Open [PureBlackOLED in the Marketplace](https://marketplace.visualstudio.com/items?itemName=HuaHua-Technophile.pureblackoled-dark2026-defaulttheme) and choose **Install**. From a terminal with the VS Code CLI, you can use:

   ~~~sh
   code --install-extension HuaHua-Technophile.pureblackoled-dark2026-defaulttheme
   ~~~

2. Open **Preferences: Color Theme** and select **Pure Black OLED - Dark 2026**.

To install from a file, download the [v1.0.0 VSIX](https://github.com/HuaHua-Technophile/PureBlackOLED-Dark2026-DefaultTheme/releases/download/v1.0.0/pureblackoled-dark2026-defaulttheme-1.0.0.vsix) and open **Extensions: Install from VSIX…**. The [release notes](https://github.com/HuaHua-Technophile/PureBlackOLED-Dark2026-DefaultTheme/releases/tag/v1.0.0) include the package's SHA-256 checksum.

If a background is still gray, check the active theme and look for `workbench.colorCustomizations` in your User and Workspace settings. A custom color there can override the theme.

<a name="how-it-stays-close-to-dark-2026"></a>

<a name="guide-5"></a>

## 🧬 How it stays close to Dark 2026

The theme is a small overlay over the [Dark 2026 source](https://github.com/microsoft/vscode/blob/df53daabb18cd157bdb08c7f01c34df936cf12f4/extensions/theme-defaults/themes/2026-dark.json) from VS Code **1.132.0**, built-in extension `vscode.theme-defaults` **10.0.0**. It includes the four upstream theme files locally and pins their commit and SHA-256 hashes in [the baseline configuration](config/upstream.json).

The audit resolves both theme chains before comparing them. It checks that only allowlisted backgrounds changed and that TextMate rules, semantic token rules, and the semantic highlighting setting match the baseline. The installed extension contains theme files and assets, with no runtime code or network requests.

<a name="build-and-verify"></a>

## 🧪 Build and verify

CI uses **Node.js 24** and **pnpm 11.18.0**. From the repository root:

~~~sh
pnpm install --frozen-lockfile
pnpm run sync:check
pnpm run validate
~~~

To package and inspect a VSIX:

~~~sh
pnpm run vsix
node scripts/inspect-vsix.mjs dist/pureblackoled-dark2026-defaulttheme-1.0.0.vsix
~~~

Open [the visual test workspace](test/visual.code-workspace) to compare language fixtures and the diff editor. See the [maintenance guide](MAINTENANCE.md) for the baseline update procedure.

<a name="license-and-attribution"></a>

## 📜 License and attribution

PureBlackOLED is an independent community extension. Project-authored files use the [MIT License](LICENSE). The unmodified theme files from Microsoft VS Code (Code - OSS) are also MIT-licensed. See the [third-party notices](THIRD_PARTY_NOTICES.md) and [upstream license](licenses/vscode-MIT.txt).
