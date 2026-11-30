# Spec Delta

## Purpose

Define the item form used to add or edit a shopping-list item, including validation, totals preview, and save actions.

## ADDED Requirements

### Requirement: Item form captures the supported item fields
The item form SHALL capture a required name, quantity, unit, optional unit price, category, and optional notes. It SHALL support the units UN and KG and the established list categories, defaulting new items to Others.

#### Scenario: User opens a blank form
- **WHEN** the user starts adding an item
- **THEN** the form shows the supported fields with UN and Others selected by default

#### Scenario: User edits an existing item
- **WHEN** the user edits an item
- **THEN** the form is populated with that item's current values

#### Scenario: User selects KG and enters a price per kilogram
- **WHEN** the user selects KG and enters a weight and price per kilogram
- **THEN** the form labels the weight and price by kilogram, shows a BRL currency prefix, and previews weight × price per kilogram = line estimate

### Requirement: Item form validates name and quantity
The form SHALL require a trimmed name from 1 to 80 characters. UN quantities SHALL be greater than zero. KG quantity MAY be zero or empty to represent an unknown weight. Quantity values SHALL be stored at milli-unit precision.

#### Scenario: Name is empty or too long
- **WHEN** the user submits a name outside the allowed length
- **THEN** the form shows an actionable validation message and does not save

#### Scenario: UN quantity is zero or invalid
- **WHEN** the selected unit is UN and quantity is not greater than zero
- **THEN** the form explains the quantity requirement and does not save

#### Scenario: KG weight is unknown
- **WHEN** the selected unit is KG and no positive weight is entered
- **THEN** the item can be saved with an unknown weight

#### Scenario: User types a non-numeric quantity
- **WHEN** the user types or pastes letters into the quantity field
- **THEN** the field keeps the last numeric value and allows only digits with at most three decimal places using a comma or point

### Requirement: Item form previews the line estimate
When a valid price and quantity are available, the form SHALL preview the line estimate using integer cents and the established quantity precision. Missing price or unknown KG weight SHALL be represented as an unavailable estimate, not as a zero-cost estimate.

#### Scenario: Price and quantity are available
- **WHEN** the user enters a valid unit price and quantity
- **THEN** the form shows the calculated line estimate formatted as BRL

#### Scenario: Price or KG weight is missing
- **WHEN** a required value for the estimate is missing
- **THEN** the preview indicates that the estimate is unavailable

### Requirement: Item form saves and supports continued entry
The form SHALL offer save and save-and-continue actions. Save SHALL close the form after a successful create or update. Save-and-continue SHALL create the item, clear entry-specific values, and keep the form open. Failed saves SHALL preserve entered values and explain the failure.

#### Scenario: User saves an item
- **WHEN** a valid item is saved successfully
- **THEN** the item is persisted and the form closes

#### Scenario: User saves and continues
- **WHEN** a valid item is saved with the continue action
- **THEN** the item is persisted and the form remains open for another item

#### Scenario: Save fails
- **WHEN** item persistence fails
- **THEN** the form keeps the entered values and shows a retryable error

### Requirement: User can dismiss the item form
The form SHALL provide a close action. Dismissing a form with unsaved changes SHALL request confirmation before discarding those changes.

#### Scenario: User closes an unchanged form
- **WHEN** the user closes a form with no unsaved changes
- **THEN** the form closes immediately

#### Scenario: User closes a changed form
- **WHEN** the user closes a form with unsaved changes
- **THEN** the form asks whether to discard the changes

### Requirement: Item form is accessible on mobile
Fields SHALL have persistent accessible labels, validation SHALL be announced to assistive technology, the keyboard SHALL not obscure the active field or primary actions, and interactive targets SHALL be at least 44 points.

#### Scenario: Validation error is shown
- **WHEN** validation fails
- **THEN** assistive technology can identify the affected field and its error
