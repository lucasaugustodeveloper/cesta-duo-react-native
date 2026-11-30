# Spec Delta

## Purpose

A Home permite que cada pessoa encontre rapidamente listas de compras ativas e concluídas, acompanhe seu estado e abra ou crie uma lista. Ela apresenta os dados disponíveis sem ocultar carregamento, falhas ou ausência de listas.

## ADDED Requirements

### Requirement: Home separates active and completed lists
The Home SHALL display the user's lists in distinct “Listas ativas” and “Concluídas” sections, showing only sections that contain lists.

#### Scenario: Both sections have lists
- **WHEN** the user's result contains active and completed lists
- **THEN** Home shows the “Listas ativas” section before “Concluídas”

#### Scenario: Only one section has lists
- **WHEN** the user's result contains lists in only one status
- **THEN** Home shows that section and omits the empty section heading

### Requirement: Lists are ordered by most recent activity
Within each section, Home SHALL order lists by most recent update first.

#### Scenario: Lists have different update times
- **WHEN** Home receives multiple lists in the same section
- **THEN** the list with the newest update appears first

### Requirement: Active list cards show progress and estimated total
Each active list card SHALL show the list name, item count, marked item count, progress, last update date, and estimated total using pt-BR formatting. Items without a valid price or quantity SHALL remain represented in the item count and SHALL NOT contribute to the estimated total.

#### Scenario: Active list has items
- **WHEN** an active list is displayed
- **THEN** its card shows the total item count, marked count, progress indicator, date, and estimated total

#### Scenario: Active list is empty
- **WHEN** an active list has no items
- **THEN** its card shows zero items, zero progress, and a zero estimated total

### Requirement: Completed list cards show final purchase summary
Each completed list card SHALL identify the list as concluded and show its name, item count, marked item count, completion progress, spent total, and completion date using pt-BR formatting.

#### Scenario: Completed list is displayed
- **WHEN** Home displays a completed list
- **THEN** its card is visibly marked “Concluída” and presents its final counts, progress, spent total, and date

### Requirement: User can create a list from Home
The “+ NOVA LISTA” header action SHALL open the new-list flow. It SHALL be unavailable while the device is offline, and the interface SHALL explain that list creation requires a connection.

#### Scenario: User starts list creation online
- **WHEN** the user activates “+ NOVA LISTA” while online
- **THEN** the new-list flow opens

#### Scenario: User attempts list creation offline
- **WHEN** the user activates “+ NOVA LISTA” while offline
- **THEN** creation does not start and Home explains that a connection is required

### Requirement: User can open a list from its card
Selecting a list card SHALL open that list's detail, whether it is active or completed.

#### Scenario: Active list selected
- **WHEN** the user selects an active list card
- **THEN** the active list detail opens for that list

#### Scenario: Completed list selected
- **WHEN** the user selects a completed list card
- **THEN** its read-only completed detail opens

### Requirement: Active list management respects the user's role
An active list card SHALL expose list management actions only when permitted by the user's role; rename and delete actions SHALL be available only to the creator. Completed lists SHALL NOT expose rename or delete actions.

#### Scenario: Creator opens active list actions
- **WHEN** the creator opens the actions menu on an active list
- **THEN** rename and delete actions are available

#### Scenario: Non-creator opens active list actions
- **WHEN** a non-creator opens the actions menu on an active list
- **THEN** creator-only rename and delete actions are not available

#### Scenario: User views completed list
- **WHEN** the user views a completed list card
- **THEN** no rename or delete action is offered

### Requirement: Home communicates loading, error, and empty states
Home SHALL communicate when list data is loading, provide a retry action after a recoverable load failure, and provide a clear create-list action when the user has no lists.

#### Scenario: Lists are loading
- **WHEN** Home has not yet received the list result
- **THEN** it shows a loading state without presenting an empty state

#### Scenario: Loading lists fails
- **WHEN** the list request fails
- **THEN** Home explains that lists could not be loaded and offers retry

#### Scenario: User has no lists
- **WHEN** the list result is successful and contains no lists
- **THEN** Home presents an empty state with a clear action to create a list

### Requirement: Home remains usable with accessible controls
Home SHALL use the established dark theme, support system font scaling and screen readers, and provide touch targets of at least 44 points for its primary actions and list-card controls.

#### Scenario: User navigates Home with assistive technology
- **WHEN** a screen reader user focuses a primary action or list card
- **THEN** the control exposes a meaningful accessible name and its list status where applicable
