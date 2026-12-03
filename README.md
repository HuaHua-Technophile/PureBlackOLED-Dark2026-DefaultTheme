# PureBlackOLED for VS Code

<p align="center">
  <a href="https://huahua-technophile.github.io/PureBlackOLED-Dark2026-DefaultTheme/"><img src="docs/showcase/banner.jpg" alt="PureBlackOLED, a pure-black workbench theme based on VS Code Dark 2026" width="1200"></a>
</p>

A Dark 2026 color theme for Visual Studio Code. It sets 33 workbench backgrounds to pure black (`#000000`) and keeps Dark 2026’s syntax colors and highlights for selections, search matches, and diffs.

[🖼️ Workbench preview](#see-the-theme-in-use) · [🎨 Compare both themes](#try-both-themes-in-the-same-window)

[⬇️ VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=HuaHua-Technophile.pureblackoled-dark2026-defaulttheme) · [VSIX 1.0.0](https://github.com/HuaHua-Technophile/PureBlackOLED-Dark2026-DefaultTheme/releases/download/v1.0.0/pureblackoled-dark2026-defaulttheme-1.0.0.vsix) · [Project site](https://huahua-technophile.github.io/PureBlackOLED-Dark2026-DefaultTheme/)

**See the difference with one file open.** The screenshots below show a real VS Code test workspace. The editor, Explorer, and terminal are the darkest surfaces. Open the diff and Quick Input previews to see where red, green, and blue highlights still show through.

## See the theme in use

[![The Visual Studio Code workbench with a pure-black editor, Explorer, and terminal and colored TypeScript syntax](docs/showcase/workbench.png)](reports/screenshots/workbench.png)

This detail comes from the project’s VS Code test workspace, captured with PureBlackOLED active. Click it for the original, including the full editor and terminal.

<details>
<summary>See the diff editor and quick input</summary>

[![Git diff fixture showing red removals and green additions against the black editor surface](docs/showcase/diff.png)](reports/screenshots/diff.png)

The diff view retains distinct backgrounds for removals and additions.

[![Quick input on black with its selected row still highlighted blue](docs/showcase/quick-input.png)](reports/screenshots/quick-input.png)

Quick input keeps the selection highlight so it is still easy to see which result will open.

</details>

## Try both themes in the same window

1. Open [the visual test workspace](test/visual.code-workspace) and a language fixture. Switch between Dark 2026 and PureBlackOLED in **Preferences: Color Theme**, keeping the same file and window layout. Focus on the editor canvas, Explorer, and terminal first.
2. Select a few symbols, then search for one of them. The syntax and the selection and match highlights should still be distinguishable against the black canvas.
3. Open the Git diff fixture shown above, then use Quick Open. Check that additions, removals, and the selected result are still visible.

| If you are trying to check | Open |
| --- | --- |
| The active theme or a workspace-level override | **Preferences: Color Theme** and workbench.colorCustomizations in settings |
| Exactly which backgrounds change | [Background allowlist](config/background-overrides.json) |
| The upstream Dark 2026 version used to build this extension | [Pinned baseline](config/upstream.json) |

## What changes

| Area | Set to pure black | Kept from Dark 2026 |
| --- | --- | --- |
| Editor | Canvas, gutter, sticky scroll, and widget base surfaces | Syntax and semantic token colors, current line, diagnostics, selections, and search matches |
| Navigation | Side bars, tab backgrounds, breadcrumbs, and activity bar | Text, icons, borders, focus indicators, and the active tab's top border |
| Panels and popups | Terminal, panel, menus, quick input, and notification base backgrounds | Hover and selected items, buttons, badges, Git indicators, and diff colors |

The [background allowlist](config/background-overrides.json) documents each changed color. The [resolved-theme audit](reports/theme-diff-audit.json) recorded 33 approved overrides and no unexpected differences.

## Install

Use **VS Code 1.130.0 or a later 1.x release**. Version 1.132.0 in the audit identifies the VS Code source used as the color baseline.

1. Open [PureBlackOLED in the Marketplace](https://marketplace.visualstudio.com/items?itemName=HuaHua-Technophile.pureblackoled-dark2026-defaulttheme) and choose **Install**. From a terminal with the VS Code CLI, you can use:

   ~~~sh
   code --install-extension HuaHua-Technophile.pureblackoled-dark2026-defaulttheme
   ~~~

2. Open **Preferences: Color Theme** and select **Pure Black OLED - Dark 2026**.

To install from a file, download the [v1.0.0 VSIX](https://github.com/HuaHua-Technophile/PureBlackOLED-Dark2026-DefaultTheme/releases/download/v1.0.0/pureblackoled-dark2026-defaulttheme-1.0.0.vsix) and open **Extensions: Install from VSIX…**. The [release notes](https://github.com/HuaHua-Technophile/PureBlackOLED-Dark2026-DefaultTheme/releases/tag/v1.0.0) include the package's SHA-256 checksum.

If a background is still gray, check the active theme and look for `workbench.colorCustomizations` in your User and Workspace settings. A custom color there can override the theme.

## How it stays close to Dark 2026

The theme is a small overlay over the [Dark 2026 source](https://github.com/microsoft/vscode/blob/df53daabb18cd157bdb08c7f01c34df936cf12f4/extensions/theme-defaults/themes/2026-dark.json) from VS Code **1.132.0**, built-in extension `vscode.theme-defaults` **10.0.0**. It includes the four upstream theme files locally and pins their commit and SHA-256 hashes in [the baseline configuration](config/upstream.json).

The audit resolves both theme chains before comparing them. It checks that only allowlisted backgrounds changed and that TextMate rules, semantic token rules, and the semantic highlighting setting match the baseline. The installed extension contains theme files and assets, with no runtime code or network requests.

## Build and verify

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

## License and attribution

PureBlackOLED is an independent community extension. Project-authored files use the [MIT License](LICENSE). The unmodified theme files from Microsoft VS Code (Code - OSS) are also MIT-licensed. See the [third-party notices](THIRD_PARTY_NOTICES.md) and [upstream license](licenses/vscode-MIT.txt).
