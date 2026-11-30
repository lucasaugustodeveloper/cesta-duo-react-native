# Design

## Context

See [proposal.md](proposal.md) for motivation. `src/app/index.tsx` is currently an Expo template route, the repository has no product data integration yet, and `src/theme/tokens.ts` already defines the measured dark palette, spacing, radii, typography names, and 44-point touch target. `docs/PRD.md` and `docs/ARCHITECTURE.md` define the list summary rules and use TanStack Query as the remote cache.

## Goals / Non-Goals

**Goals:**
- Make Home a thin route that renders reusable feature components and responds to loading, success, and error query states.
- Keep summary calculations consistent with the domain rules and display values in pt-BR.
- Match the screenshot's Android-first hierarchy while allowing content and controls to adapt to font scaling and small screens.

**Non-Goals:**
- Implement the create-list form, list detail, rename/delete flows, API contracts, guest identity, or offline persistence in this change.
- Introduce a global store or new UI library.

## Decisions

- **Keep route orchestration separate from Home UI.** `src/app/index.tsx` will compose the feature screen; query access, list cards, section labels, and empty/error/loading presentations belong under `src/features/home/`. This follows the architecture's route boundary and keeps the screen behavior independently reviewable. A single large route component was considered but would mix navigation, query states, and visual elements.
- **Use the existing remote query cache as the source of Home data.** Consume the lists query exposed by the API/data layer and invalidate or refresh it after list creation. Do not duplicate query results in a screen-local or global store. If the list query does not yet exist, implement the smallest reusable query in the existing data architecture rather than adding another state library.
- **Derive summaries from canonical list data.** Use shared domain helpers for progress, marked/total counts, totals, and pt-BR formatting; do not independently recalculate money in card components. Exclude incomplete price/quantity lines from totals according to `docs/PRD.md`.
- **Use the header as the Home creation entry point.** The “+ NOVA LISTA” action is explicit and sufficient. Omit the floating “+” shown in the reference image to avoid a duplicate control.
- **Use native React Native primitives and centralized theme tokens.** Compose accessible buttons/cards with existing colors, spacing, radius, Roboto/Lora conventions, and safe-area handling. Avoid fixed screen heights and preserve readable layouts under system font scaling. A web-style CSS or component-library approach was considered but conflicts with the Android-first native direction.
- **Represent loading, error, empty, and populated states explicitly.** A successful empty result differs from an unresolved or failed request. Retry triggers a query refetch; existing cached data can remain visible during background refresh, with connection/sync feedback following shared app conventions.
- **Test at the domain, screen, and navigation boundaries.** Use Jest 30 with the `jest-expo` preset for pure summary/ordering rules, React Native Testing Library 14 or later for Home states and actions, and `expo-router/testing-library` for route transitions. Use controlled API responses rather than a live service in automated component tests. When the full Phase 1 path exists, run one Android Maestro flow for guest → Home → create → detail. Expo SDK 58 documents this Jest/Testing Library pairing; Vitest was considered, but the Expo preset and Router utilities reduce configuration work here.

## Risks / Trade-offs

- [Summary logic can drift from the Vue/API rules] → Reuse domain calculations and cover count, progress, and total edge cases with focused checks.
- [The reference has a fixed 375 px width and may not show dynamic type] → Treat measurements as visual guidance; use flexible cards, wrapping text, and system font scaling.
- [Home may be implemented before create/detail flows exist] → Keep navigation targets explicit and integrate them as the corresponding routes become available; do not leave controls with placeholder actions.

## Migration Plan

No data or backend migration is required. Replace the template content at `/`, wire the Home screen to the existing list query, and connect creation/detail actions to their routes as those flows are implemented. Rollback consists of restoring the prior route component.
