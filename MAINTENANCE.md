# Maintenance Guide

## Architecture

`themes/pure-black-oled-dark-2026-color-theme.json` is intentionally a thin
overlay. It locally includes the pinned official entry theme and defines only
the reviewed `#000000` background overrides.

Cross-extension inheritance is not used. Theme contribution paths must remain
inside the extension, and VS Code resolves a theme `include` relative to the
theme file rather than by built-in theme ID. Depending on installation layout
or traversing into another extension would be non-portable across desktop,
remote, and web environments.

## Updating the official baseline

1. Identify the latest stable VS Code release and immutable source commit.
2. Inspect `extensions/theme-defaults/package.json` and the Dark 2026 entry.
3. Review the full include chain and its license at that commit.
4. Update `config/upstream.json`, including every expected SHA-256 value.
5. Run `pnpm run sync:update` to vendor the exact files.
6. Review every upstream color difference, especially new `*Background` IDs.
7. Do not add a background to the OLED allowlist solely because its name
   contains `background`. Classify it first as static surface or functional
   state.
8. Run `pnpm run sync:check`, `pnpm run validate`, and `pnpm run vsix`.
9. Install the VSIX into a clean profile of the matching stable VS Code release
   and repeat the visual checklist.
10. Record the new baseline in README, CHANGELOG, and the release notes.

## Background policy

The reviewed allowlist lives in `config/background-overrides.json`. Static base
surfaces may be pure black. These classes remain upstream unless a future
release review gives a specific reason to change them:

- Selection and focus
- Hover and active controls
- Current line, word highlight, and search matches
- Diff and merge states
- Errors, warnings, validation, and diagnostics
- Buttons, badges, progress, and Git decorations
- Chat request bubbles and other semantic content blocks

Tab surfaces are included because the extension promises a pure-black editor
tab region. Their official foregrounds, borders, and active top border remain
unchanged so state is still visible.

## Audit contract

`scripts/audit-theme.mjs` resolves both include chains and fails unless:

- The only changed workbench colors are allowlisted and equal `#000000`.
- Resolved TextMate token rules are byte-for-byte equivalent after parsing.
- Resolved semantic token rules and `semanticHighlighting` are equivalent.
- The overlay defines no token or semantic token rules of its own.

The generated report is `reports/theme-diff-audit.json`.
