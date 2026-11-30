# Spec Delta

## Purpose

Permite consultar e operar uma lista de compras compartilhada em andamento, incluindo seus totais, itens por categoria e ações compatíveis com o estado ativo ou concluído.

## ADDED Requirements

### Requirement: List detail presents the current list and synchronization state
The detail screen SHALL show the list name, a back action, sharing entry point, and a meaningful synchronization state. It SHALL distinguish loading, recoverable error, active, and completed results.

#### Scenario: Active list loads
- **WHEN** the active list detail is opened and data is received
- **THEN** the screen shows the list name and current synchronization state

#### Scenario: List loading fails
- **WHEN** the list request fails
- **THEN** the screen explains the failure and offers retry

#### Scenario: User returns to Home
- **WHEN** the user activates the back action
- **THEN** the Home screen opens

### Requirement: List summary shows estimated total and progress
An active list SHALL show estimated total, checked-item progress, and item counts using pt-BR formatting. Empty lists SHALL show zero total and zero progress.

#### Scenario: List contains items
- **WHEN** an active list has items
- **THEN** its summary shows the estimated total and the checked count over total count with a progress indicator

#### Scenario: List is empty
- **WHEN** an active list has no items
- **THEN** its summary shows zero total and zero progress

### Requirement: List items are grouped by category and can be checked
The screen SHALL group non-empty categories in the established category order and preserve item creation order within each category. A checked item SHALL remain in place and have a visual and accessible checked state.

#### Scenario: Items span categories
- **WHEN** a list contains items in multiple categories
- **THEN** each non-empty category appears in the established order with its item count and items in creation order

#### Scenario: User checks an item
- **WHEN** the user toggles an item
- **THEN** its checked state and list summary update, and its position remains unchanged

### Requirement: User can add, edit, and remove items from an active list
An active list SHALL provide item creation and editing, and require confirmation before deleting an item. These mutation actions SHALL be unavailable for a completed list.

#### Scenario: User adds an item
- **WHEN** the user selects the add-item action from an active list
- **THEN** the item-entry form opens for a new item

#### Scenario: User edits an item
- **WHEN** the user selects an item in an active list
- **THEN** the item-entry form opens with its current values

#### Scenario: User removes an item
- **WHEN** the user requests item removal
- **THEN** the screen asks for confirmation before deleting the item

#### Scenario: Completed list is opened
- **WHEN** a completed list detail is shown
- **THEN** its items are read-only and add, edit, check, and remove controls are unavailable

### Requirement: Active item rows support quick adjustments
An active item row SHALL expose quick quantity and price adjustments in addition to full editing. Quantity and price changes SHALL update the displayed line estimate and list summary using the product precision rules.

#### Scenario: User adjusts quantity from a row
- **WHEN** the user changes an item's quantity with a quick control
- **THEN** the quantity, line estimate, and list estimate update without moving the item

#### Scenario: User adjusts price from a row
- **WHEN** the user changes an item's price with a quick control
- **THEN** the price, line estimate, and list estimate update without moving the item

### Requirement: Checking an incomplete item offers data completion
When an item is checked while its price is missing or its KG weight is unknown, the screen SHALL offer the user a way to fill in the missing values or skip and keep the item checked.

#### Scenario: Checked item has missing price or weight
- **WHEN** the user checks an item without a price or with unknown KG weight
- **THEN** the screen offers to enter the missing data or skip the prompt

#### Scenario: User skips missing-data entry
- **WHEN** the user skips the missing-data prompt
- **THEN** the item remains checked and its unavailable estimate is excluded from the spent amount

### Requirement: List footer exposes purchase completion
An active list SHALL provide a purchase completion action that opens a confirmation showing checked and unchecked counts and the amount to be spent. Completion SHALL be unavailable while offline.

#### Scenario: User requests completion online
- **WHEN** the user activates completion while online
- **THEN** a confirmation shows checked and unchecked counts and the total of checked items with valid price and quantity

#### Scenario: User requests completion offline
- **WHEN** the user attempts to complete a list while offline
- **THEN** completion does not start and the screen explains that a connection is required

### Requirement: List detail remains accessible and usable on mobile
Primary controls SHALL expose meaningful screen-reader labels, support system font scaling and safe areas, and provide touch targets of at least 44 points.

#### Scenario: Screen reader focuses an item control
- **WHEN** a screen reader focuses an item or primary list action
- **THEN** the control announces its purpose, item name, and checked or list status where applicable
