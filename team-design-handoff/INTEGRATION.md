# Integration and team coordination

## Tailwind setup

In the module's Tailwind configuration, add the shared preset and keep the module's own content paths and plugins:

```js
const himsPreset = require('./team-design-handoff/tailwind.preset.cjs');

module.exports = {
  presets: [himsPreset],
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
};
```

For an ESM Tailwind configuration, import the CommonJS preset as its default export. Update the relative path to match where this folder is placed in the consuming repository.

Import the CSS variables before module styles:

```css
@import './team-design-handoff/tokens.css';
```

If the team uses a different styling system, use `tokens.css` directly. Keep font loading consistent with `DESIGN.md`; Plus Jakarta Sans and JetBrains Mono are the HIMS font families, with system fallbacks.

## Handoff checklist

- Keep patient name and UHID together on patient-linked screens.
- Use shared status meaning and labels; do not communicate state using color alone.
- Use one primary action per task area and group secondary actions.
- Include loading, empty, error, success, disabled, and confirmation states where applicable.
- Review at 390 px, 768 px, and 1280 px, with keyboard-only navigation and 200% zoom.
- Confirm text contrast, visible focus, touch target size, and reduced-motion behavior.
- Use the owning module's approved API/schema and clinical terminology; this kit does not define API behavior.

## Keeping modules aligned

Treat `tokens.json` as the token value source. If a shared value changes, update `tokens.css`, `tailwind.preset.cjs`, `DESIGN.md`, and this handoff together. Include affected modules and screenshots in the change request. Keep module-specific additions semantic and documented; do not locally redefine shared status colors or typography.

This handoff defines design rules and component behavior, not a shared runtime component library. The teams can implement equivalent components in their own React/Next applications while matching the contracts in `COMPONENTS.md`.
