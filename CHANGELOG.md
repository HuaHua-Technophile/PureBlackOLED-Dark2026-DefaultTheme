# Changelog

All notable changes to this extension are documented here.

## 1.0.1 - 2026-12-28

- Share source and VSIX checks and verify package identity during the build.
- Remove duplicate CI steps. Theme colors and highlighting are unchanged.

## 1.0.0 - 2026-08-07

- Added the Pure Black OLED - Dark 2026 color theme.
- Pinned the official Dark 2026 source chain to VS Code 1.132.0 at commit
  `df53daabb18cd157bdb08c7f01c34df936cf12f4`.
- Changed only reviewed static workbench and popup base surfaces to `#000000`.
- Preserved official TextMate token colors, semantic token colors, functional
  state backgrounds, foregrounds, borders, accents, diagnostics, and Git colors.
- Added upstream hash verification, JSON validation, theme difference auditing,
  VSIX content inspection, representative language fixtures, and release docs.
