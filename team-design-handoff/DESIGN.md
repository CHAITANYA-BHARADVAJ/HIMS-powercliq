# HIMS Shared Design System

**Status:** v1.0 · **Surface mode:** Operate · **Platform:** responsive web

This is the shared visual and interaction contract for HIMS modules. It is intended for the Billing & Finance desk, patient registry, OPD, diagnostics/LIMS, pharmacy, and patient payment experiences. Module teams may extend it when a real workflow requires a new pattern; they should not create competing global colors, typography, or control behavior.

## Product context

HIMS is an operational healthcare system used by staff at a busy hospital counter and by patients on mobile web. Staff need to identify a patient by UHID, move through clinical and billing tasks quickly, and understand record and payment status without interpretation. Patients need to verify invoice identity, charges, and remaining balance before paying.

The interface should feel calm, precise, trustworthy, and practical under time pressure. Prioritize clear task hierarchy, dense but readable information, obvious next steps, resilient forms, and consistent state feedback. Avoid decorative dashboards or marketing-style layouts in task screens.

## Design principles

1. **Identity before action.** Keep patient name and UHID together wherever staff create or change patient-linked records.
2. **One primary action.** Each screen or panel has one visually dominant next step. Secondary actions are quieter or grouped.
3. **State is explicit.** Status always has a text label; color is a supplement. Use consistent names and transitions across modules.
4. **Reveal complexity when needed.** Keep routine paths short. Put optional adjustments and uncommon actions behind clear disclosure.
5. **Keep context close.** Show patient, encounter, and current balance near the action that uses them.
6. **Design for the work surface.** Staff desktop/tablet screens favor scanability and keyboard use. Patient payment pages favor one-column mobile layouts and thumb-friendly actions.
7. **Never trade clinical or financial clarity for decoration.** Avoid visual effects that compete with patient identity, clinical information, or money amounts.

## Visual language

### Color

Use deep teal for primary product actions and navigation, slate for text and structural surfaces, and white for working surfaces. Use status colors consistently:

| Meaning | Token | Usage |
|---|---|---|
| Primary action / selected navigation | `hims.primary.700` | Main action, selected item, focused brand accent |
| Primary hover | `hims.primary.800` | Hover/pressed emphasis |
| Canvas | `hims.surface.canvas` | Application background |
| Surface | `hims.surface.card` | Panels, forms, tables |
| Text | `hims.text.primary` | Main content |
| Secondary text | `hims.text.secondary` | Supporting copy and metadata |
| Border | `hims.border.default` | Inputs, table dividers, panel boundaries |
| Success / paid | `hims.status.success.*` | Paid, confirmed, completed |
| Warning / partial | `hims.status.warning.*` | Partial, pending attention |
| Info / issued | `hims.status.info.*` | Issued, informational state |
| Danger / cancelled | `hims.status.danger.*` | Destructive action, cancelled, blocking errors |

The canonical values are in [`design-system/tokens.json`](design-system/tokens.json) and [`design-system/tokens.css`](design-system/tokens.css). Do not use color alone to communicate state. Check text contrast against WCAG AA for actual text/background combinations.

### Typography

- **UI and body:** Plus Jakarta Sans, with system sans-serif fallback.
- **Measurements and identifiers:** JetBrains Mono for currency amounts, UHIDs, invoice IDs, dates where alignment matters, and transaction references.
- Use sentence case for labels and headings. Reserve uppercase text for short metadata labels only.
- Recommended scale: 12 px metadata, 14 px dense table/supporting text, 16 px standard body and controls, 20 px section title, 24–32 px page title or key amount.
- Use tabular numerals for currency and aligned quantities. Format all financial values as INR with two decimal places unless the domain explicitly calls for a whole-unit count.

### Layout and spacing

- Use the 4 px spacing base in `tokens.json`; common gaps are 8, 12, 16, 24, and 32 px.
- Keep work surfaces within a readable content width; allow tables to use the available desktop width.
- Use 12–16 px corner radii for panels and 8–12 px for controls. Reserve pill shapes for compact status chips and toggles.
- Prefer one clear panel boundary (border or shadow) over nested card stacks.
- Keep large amounts visually prominent but subordinate to the task heading and patient identity.
- Desktop tables may scroll horizontally only for secondary columns. At tablet/mobile widths, convert high-value rows into stacked cards or remove nonessential columns.

### Icons and imagery

- Use Lucide icons with a consistent 1.75–2 px stroke.
- Icons supplement text and must have an accessible name when used without visible text.
- Do not use emoji or Unicode symbols as replacements for the icon system.
- Use real assets only when they clarify a real product or clinical concept. Do not invent hospital logos, certifications, outcome claims, or facility details.

## Shared interaction patterns

### Navigation

- Keep module navigation labels short and consistent across modules.
- Identify the current module and current location with both a visual active state and accessible navigation semantics.
- Provide a persistent primary action only when it is genuinely global and high frequency; avoid repeating the same create action in every panel.
- Mobile navigation uses a labeled drawer, Escape to close, focus management, and return focus to the opener.

### Forms and patient identity

- Put the patient lookup first for patient-linked tasks. Search by UHID and the identifiers supported by the owning module.
- Show patient name and UHID together in search results and after selection. Include phone only when relevant to the task.
- Clearly distinguish required fields. Place validation beside the field and preserve entered values after recoverable errors.
- Use sensible defaults only when they are safe and obvious. Do not silently add billable services, diagnoses, medicines, or clinical values.
- For multi-part tasks, group the flow into patient, task details, and review/submit. A step indicator is useful only when it reflects real progress.
- Keep optional or infrequent fields behind a labeled disclosure.

### Tables and records

- Prioritize record identity, status, key date, and next action.
- Keep filters visible and make active filters easy to clear. Search behavior must be clear: apply-on-type or explicit submit.
- Use row actions with visible labels where space permits. Avoid more than one prominent action per row.
- Provide loading, empty, error, and success states with a next step where possible.

### Status and workflow

- Use the canonical status map in [`design-system/tokens.json`](design-system/tokens.json).
- A status badge includes text. Pair status with the user’s next step when relevant (for example, “Awaiting payment”).
- Define legal status transitions in the owning module; the visual system should not imply that a transition occurred until confirmed by the service.
- For destructive, irreversible, or financially consequential actions, explain the outcome before confirmation.

### Payments and high-consequence actions

- Show patient, invoice reference, amount due, payment amount, and balance after payment together before confirmation.
- Separate online gateway from counter collection; reveal only the relevant method choices for the selected path.
- Keep payment confirmation distinct from payment initiation. A loading or callback state is not a successful settlement.
- Preserve typed amounts and show actionable recovery if payment fails.
- Display a clear receipt/settled state after confirmed completion.

### Feedback and motion

- Use inline feedback for field errors, an alert for blocking errors, and a brief toast for completed secondary actions.
- Announce async loading/success/error states to assistive technology (`role="status"` or `role="alert"` as appropriate).
- Keep transitions short and functional. Respect `prefers-reduced-motion`.

## Responsive behavior

Use these as baseline breakpoints; a module can add a breakpoint only when its content needs it.

| Range | Layout behavior |
|---|---|
| `< 640 px` | One column; stacked records; full-width primary actions; touch targets at least 44 px high; avoid wide editable tables. |
| `640–1023 px` | Tablet-friendly two-column forms where practical; preserve comfortable input width; stack summary below task content if needed. |
| `≥ 1024 px` | Desktop workbench; persistent module navigation where appropriate; tables and side-by-side summaries are allowed. |

Patient-facing payment and confirmation flows should be designed mobile-first even when opened from a desktop-generated QR code.

## Accessibility baseline

- Target WCAG 2.2 AA for new work and avoid reducing existing accessibility.
- All tasks must work with keyboard only. Focus order follows the visual task order; focus indicators remain visible.
- Inputs have persistent labels; errors are associated with their fields.
- Dialogs manage focus, support Escape when safe, and return focus to the opener.
- Status is not communicated through color alone. Text contrast target is at least 4.5:1 for normal text and 3:1 for large text.
- Touch targets are at least 44 × 44 CSS px when feasible.
- Support 200% zoom, reduced motion, and screen-reader announcements for async changes.
- Print documents have a dedicated print layout; app navigation and interactive controls do not appear on the printed artifact.

## Module boundaries and extension rules

- Shared shell, typography, palette, spacing, control behavior, accessibility, and status semantics are common across modules.
- Clinical terminology, domain-specific fields, and workflow transitions belong to the owning module and must match its approved API/schema contract.
- A module may add semantic tokens (for example, a diagnostic category accent) but must not repurpose success/warning/danger colors.
- A module may add a component when it expresses a distinct reusable interaction. Document its purpose, states, keyboard behavior, and responsive behavior in `design-system/COMPONENTS.md` before other teams copy it.
- Avoid duplicating patient identity formatting or status mappings in each module. Consume shared components/utilities or use equivalent implementations with the same contract.

## Delivery checklist for module teams

- [ ] Uses the shared font, color, spacing, radius, and status tokens.
- [ ] Uses consistent patient identity (name + UHID) on patient-linked records.
- [ ] Presents one primary action and groups secondary actions.
- [ ] Has loading, empty, error, success, disabled, and confirmation states as applicable.
- [ ] Works at phone, tablet, desktop, keyboard-only, and 200% zoom.
- [ ] Meets contrast and focus requirements; status labels are not color-only.
- [ ] Uses the owning module’s approved data/status contract and does not fabricate live data.
- [ ] Has reviewed screenshots at the supported viewport sizes before integration.

## Source of truth and change process

`DESIGN.md` defines principles and usage. `design-system/tokens.json` is the machine-readable token source; `tokens.css` and `tailwind.preset.cjs` expose those tokens to implementations. `design-system/COMPONENTS.md` records cross-module component contracts.

Propose shared changes in a pull request that updates the source token file and all generated/adapted artifacts together. Include the reason, affected modules, screenshots, and accessibility impact. Do not silently fork the shared palette in a module.
