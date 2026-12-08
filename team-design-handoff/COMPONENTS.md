# Shared component contracts

This file defines behavior and content contracts, not a mandate to use one frontend framework. Teams may implement these patterns in React, Next.js, or another approved stack while preserving the same interaction and accessibility behavior.

## App shell

- Includes the HIMS product identity, module navigation, current module, page title/context, and main content landmark.
- Desktop may use persistent navigation. Mobile uses an accessible drawer with Escape handling, focus entry/return, and a clear close control.
- Global create/lookup actions appear once in a stable location; do not repeat them in every panel.

## Patient identity block

- Required display: patient name and UHID, in that order and visually associated.
- Optional details: phone and demographic/clinical context only when needed by the task.
- Search results include identity information sufficient to distinguish similar names. Selection has a visible and programmatically announced state.
- Do not use name alone as a confirmation for a patient-linked action.

## Status badge

- Always contains a visible text label plus optional icon/color.
- Uses the semantic status palette and shared labels. Do not invent alternate text for the same state in a module.
- Must remain understandable in grayscale and to screen readers.

## Primary and secondary actions

- One primary button per task region. It uses the primary brand color and names the result (for example, “Save draft”, “Issue invoice”, “Collect payment”).
- Secondary actions use a quiet outlined or text treatment. Destructive actions use danger styling and are visually separated from the primary path.
- Icon-only actions require accessible names and a tooltip/title for pointer users.

## Search and filters

- Search has a visible or screen-reader label, an example only when useful, a clear button when populated, and a defined apply behavior.
- Active filters are visible and individually removable or resettable.
- Empty results explain whether the issue is no data or filters and offer the appropriate next action.

## Data table / record list

- Desktop table headings are semantic. Numeric columns align consistently; dates and IDs use a predictable format.
- Row actions are limited to the most relevant next action plus record view. Less common actions are grouped.
- Mobile layouts present patient/record identity, state, key amount/date, and next action without requiring horizontal scrolling for the main task.

## Forms

- Persistent labels, required/optional indicators, inline validation, disabled/loading states, and error recovery are required.
- Keep entered values after recoverable submission errors.
- Use progressive disclosure for uncommon fields. Do not hide required information behind ambiguous icons.

## Modal / drawer

- Use only for focused choices or confirmations that need protected attention; do not use a modal for a long multi-step task.
- Provide a descriptive title, keyboard focus management, Escape behavior when safe, visible close/cancel, and focus return.
- Destructive or financial confirmations state the effect in plain language.

## Currency summary

- Show a clear hierarchy of subtotal, adjustment(s), total/amount due, amount paid, and remaining balance where applicable.
- Keep currency consistent (INR/₹) and align digits with tabular numerals.
- Before payment confirmation, show patient/record reference, method, amount being paid, and resulting balance together.

## Loading, empty, error, success

- **Loading:** preserve layout and announce the operation; avoid indefinite spinners without context.
- **Empty:** state what is absent and offer the next relevant action.
- **Error:** identify what failed, offer recovery, and preserve user work.
- **Success:** confirm the completed action and point to the next useful task. Never signal payment success before authoritative confirmation.
