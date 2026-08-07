# Publishing Checklist

Public Marketplace publication is deliberately separate from build and local
verification. Do not publish until the project owner explicitly approves the
final package and metadata.

## Preflight

- Confirm `package.json` name, display name, publisher ID, description, version,
  repository, icon, category, and keywords.
- Recheck extension name and display-name availability through the Marketplace
  Gallery API. The upload service remains authoritative because deleted names
  can stay reserved.
- Confirm the Publisher ID in the Marketplace publisher management page. A
  GitHub username does not automatically create a Marketplace Publisher.
- Review `reports/marketplace-name-check.json`, `reports/theme-diff-audit.json`,
  `reports/package-contents.json`, and `reports/visual-validation.md`.
- Run `pnpm run sync:check` and `pnpm run validate`.
- Package once, inspect that exact VSIX, and publish that exact file.

## Authentication

Never commit or paste a PAT into chat, source files, shell history, or CI logs.
For a first manual release, upload the verified VSIX through the Visual Studio
Marketplace publisher management page. If CLI publishing is selected, follow
the current official `vsce` documentation and use the narrowest supported
credential flow.

Azure DevOps global PATs are scheduled for retirement on 2026-12-01. Recheck
the official publishing guide before every release rather than copying an old
credential procedure.

## Final publish gate

The exact action that uploads or publishes the extension must wait for explicit
project-owner confirmation. Local packaging, installation, and validation do
not require that final confirmation.
