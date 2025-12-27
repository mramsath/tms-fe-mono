# RoutesSection Modular Structure

This directory contains the refactored, modular components extracted from the original `RoutesSection.jsx` file.

## Directory Structure

```
routes-section/
├── hooks/
│   ├── useRouteSelection.js          # Route selection state management
│   ├── useRouteModifications.js      # Track route modifications
│   ├── useTempRoutes.js              # Temporary routes management
│   └── useRouteFilters.js             # Filtering and pagination logic
├── utils/
│   ├── routeHelpers.js                # Basic route helper functions
│   ├── routeSelectability.js         # Route selectability logic
│   └── routeCapacity.js               # Route capacity checking
├── dialogs/
│   ├── DuplicateRoutesDialog.jsx     # Duplicate routes confirmation
│   ├── ClearTempRoutesDialog.jsx     # Clear temp routes confirmation
│   ├── ExecuteRoutesDialog.jsx       # Execute routes confirmation
│   ├── PreviousWeekDialog.jsx        # Previous week schedule dialog
│   └── BulkDeleteDialog.jsx          # Bulk delete confirmation
└── components/
    ├── RoutesHeader.jsx              # Main header with toggle and select all
    ├── DatePickerSection.jsx         # Date picker component
    ├── RoutesActionButtons.jsx       # Action buttons (Save, Use Template, etc.)
    ├── RoutesGrid.jsx                # Grid of route cards
    └── EmptyState.jsx                 # Empty state component
```

## Usage

The main `RoutesSection.jsx` component should import and use these modular components:

```javascript
// Example imports
import { useRouteSelection } from './routes-section/hooks/useRouteSelection';
import { useRouteFilters } from './routes-section/hooks/useRouteFilters';
import RoutesHeader from './routes-section/components/RoutesHeader';
import RoutesGrid from './routes-section/components/RoutesGrid';
import DuplicateRoutesDialog from './routes-section/dialogs/DuplicateRoutesDialog';
// ... etc
```

## Benefits

1. **Modularity**: Each component has a single responsibility
2. **Reusability**: Components can be reused in other parts of the application
3. **Testability**: Smaller components are easier to test
4. **Maintainability**: Changes to one feature don't affect others
5. **Readability**: Main component is much shorter and easier to understand

## Next Steps

To complete the refactoring:

1. Update the main `RoutesSection.jsx` to import and use these components
2. Move complex business logic (like template creation) to service files if needed
3. Add unit tests for each component
4. Update any parent components that directly reference internal RoutesSection logic

