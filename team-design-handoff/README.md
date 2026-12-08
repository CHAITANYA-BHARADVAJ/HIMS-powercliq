# HIMS frontend design handoff

Share this folder with the frontend teams building the HIMS modules. It is self-contained and includes the design rules, tokens, implementation helpers, and component behavior contracts.

## Contents

- [`DESIGN.md`](DESIGN.md) — visual and interaction standards for HIMS frontend work.
- [`tokens.json`](tokens.json) — canonical machine-readable design tokens.
- [`tokens.css`](tokens.css) — CSS variables for any frontend stack.
- [`tailwind.preset.cjs`](tailwind.preset.cjs) — shared Tailwind theme preset.
- [`COMPONENTS.md`](COMPONENTS.md) — behavior contracts for shared UI patterns.
- [`INTEGRATION.md`](INTEGRATION.md) — setup steps and change coordination.

## Quick start

1. Copy this folder into the shared HIMS repository or publish it as a versioned internal package. Keep the folder intact.
2. Import `tokens.css` in the module's global stylesheet.
3. Add `tailwind.preset.cjs` to the module's Tailwind presets, if using Tailwind.
4. Follow `DESIGN.md` and `COMPONENTS.md` when building screens and shared patterns.
5. Coordinate token changes with the other module teams and update all token artifacts together.

The root [`DESIGN.md`](../DESIGN.md) is the source of truth in this repository. This handoff copy is prepared for distribution; when the source changes, refresh the copy before sharing a new version.
