# Tasks: Shopping list and item entry screens

## 1. List detail screen

- [x] 1.1 Inspect existing list detail route, API methods, query keys, and shared category definitions; document any missing contract needed by the screens.
- [x] 1.2 Implement the list header, sync state, summary card, progress, and empty/loading/error states from the reference.
- [x] 1.3 Render category groups and item rows in the established order, with checked state, quick edits, and full-edit entry point.
- [x] 1.4 Add confirmation flows for item deletion and list completion; enforce active/completed and online/offline rules.
- [x] 1.5 Add or connect the add-item action and keep Home summaries and list detail data synchronized after mutations.

## 2. Item entry form

- [x] 2.1 Implement the mobile sheet layout and fields for name, quantity, unit, price, category, and notes.
- [x] 2.2 Implement field parsing, validation, BRL estimate preview, and precision-safe calculations.
- [x] 2.3 Connect create and update mutations, save-and-continue behavior, retryable errors, and unsaved-change dismissal.
- [x] 2.4 Add accessible labels, validation announcements, keyboard handling, safe-area support, and minimum touch targets.
- [x] 2.5 Match the KG reference with weight and per-kilogram price labels, a calculation preview, and a Queijo entry test.
- [x] 2.6 Reject non-numeric quantity input in UN and KG while preserving decimal weight entry.

## 3. Integration and verification

- [x] 3.1 Implement the product's missing-price or missing-weight prompt when checking an item, if not already available in the mobile client.
- [x] 3.2 Preserve cached reads and queued offline item edits; if mobile persistence is absent, add the smallest compatible local queue or split it into a prerequisite change before claiming offline mutation support.
- [x] 3.3 Add focused tests for item parsing, validation, calculations, grouping, and state-dependent interactions.
- [x] 3.4 Compare both screens to the provided screenshots on Android and iOS viewports, then run lint and TypeScript checks.
