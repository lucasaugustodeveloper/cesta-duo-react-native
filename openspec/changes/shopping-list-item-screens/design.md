# Design: Shopping list and item entry screens

## Context

The Home route already opens a list detail route at `src/app/list/[id].tsx`. The screenshots in `screenshot/CestaDuo - Lista de Compras.png`, `screenshot/CestaDuo - Adicionar Item.png`, and `screenshot/CestaDuo-adicionar-item-kilograma.png` define the target composition and visual hierarchy. The mobile project uses Expo Router, feature modules outside `src/app`, TanStack Query, and a typed API client. The product requirements in `docs/PRD.md` define item precision, category order, completion, and offline behavior.

The target list screen contains a compact navigation header, list title and sync state, sharing affordance, total and progress summary, category groups, item rows, a completion action, and an add-item action. The item form is presented as a mobile sheet with name, quantity/unit, price and estimate, category, notes, and save actions.

## Goals and non-goals

### Goals

- Implement the two screenshot-driven screens as native mobile UI that works on iOS and Android.
- Keep list and item behavior aligned with the existing product rules and API contracts.
- Make loading, empty, error, offline, pending-sync, active, and completed states understandable.
- Preserve precision and formatting rules for quantities and currency.

### Non-goals

- Redesign Home or add new navigation destinations.
- Add new server endpoints or change API contracts unless implementation discovers a required contract gap; any such gap should be proposed separately.
- Build a standalone sharing workflow. The header retains the sharing affordance, and its action should use an existing share capability if present.
- Add native dependencies solely for the sheet or form.

## Proposed structure

- Keep `src/app/list/[id].tsx` as the Expo Router entry point and compose a feature-level list-detail screen outside `src/app`.
- Implement the header, summary, category sections, item rows, completion footer, and item form in the existing list/items feature areas, following current component boundaries.
- Present item entry as a bottom sheet or modal that matches the supplied reference and supports keyboard insets, safe areas, and scrolling on small screens.
- Reuse existing API methods and query keys. On successful mutations, update or invalidate the list detail and Home list summaries so both screens stay consistent.
- Persist list and Home snapshots plus the ordered item outbox with `expo-sqlite`. Generate stable item and operation IDs with `expo-crypto`; replay operations in order and remove them only after the refreshed snapshot is stored.
- Keep parsing and calculation logic in testable feature utilities: BRL input to integer cents, quantity input to integer milli-units, and line estimate rounding per `docs/PRD.md`.
- Derive category ordering from the established category definition rather than duplicating a second order in the screen.

## State and behavior

- The list screen distinguishes initial loading, retryable load failure, empty active list, active list, completed read-only list, and offline or pending synchronization.
- Active items remain in their original category and creation position when checked. The row conveys checked state without moving the item.
- Item row controls support the existing quick quantity and price adjustments and open the form for full editing. Removal requires confirmation.
- If an item is checked while its KG weight or price is missing, follow the product flow to offer completion of the missing values or allow the user to skip.
- Completion is available only for active lists while online. The confirmation summarizes checked and unchecked counts and only counts checked items with valid price and quantity as spent.
- The item form validates before mutation, preserves the user's input on failure, and supports both save-and-close and save-and-continue.
- Selecting KG changes the quantity field's accessible label to weight in kilograms and the price label to price per kilogram. A complete KG entry displays its weight, unit price, and rounded line estimate together.
- Offline display uses available cached list data and communicates pending synchronization where supported by the existing data layer. Offline mutations follow the product's queued-write behavior; if that capability is not present in the mobile data layer, implement or propose the smallest required persistence work rather than silently dropping edits.

## Data and calculations

- Continue to use the existing list detail and item mutation API contracts. No server schema change is part of this change.
- Store money as integer cents and quantities as integer milli-units. Avoid floating point for persisted or displayed totals.
- A missing price or unknown KG quantity means the line estimate is unavailable and is excluded from estimated totals; do not present it as free.
- Format money and quantities for `pt-BR` and use the established rounding rule from `docs/PRD.md`.
- Category display follows the product's fixed category order; items within a category retain creation order.

## Accessibility and responsive behavior

- Use safe-area-aware layout, scrollable content, keyboard avoidance, and scalable text.
- Provide labels that include the item name and state for row controls; announce validation and mutation errors.
- Meet the project's 44-point minimum touch-target guideline and preserve visible focus/pressed feedback.

## Risks and mitigations

- **Offline mutation support may be incomplete in the mobile client.** Inspect the current query/API layer before implementation; preserve cached reads and identify any outbox work as an explicit dependency.
- **Rounding may diverge from the backend.** Reuse the product's existing calculation rules and cover cent-boundary cases in tests.
- **The reference sheet can exceed short screens.** Keep its contents scrollable and ensure the primary actions remain reachable above the keyboard.
- **Sharing may not yet be implemented in the mobile app.** Avoid introducing an unrelated share flow; connect the affordance only to an existing capability and document a follow-up if none exists.

## Verification

- Add focused tests for item parsing, validation, estimates, list grouping and state-dependent actions.
- Verify the two screen compositions against their screenshot references on a small Android viewport and a representative iOS viewport.
- Run the repository's required lint and TypeScript checks when implementation is performed.
