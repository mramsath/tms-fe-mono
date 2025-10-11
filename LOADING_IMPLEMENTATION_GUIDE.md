# Loading States Implementation Guide

## Overview
This guide documents the comprehensive loading states implementation across the TMS frontend monorepo. All loading states have been standardized using shared components for consistency and better user experience.

## New Loading Components

### 1. LoadingSpinner
A versatile spinner component with multiple variants:
- **Location**: `packages/shared/src/components/Generic/LoadingSpinner.jsx`
- **Variants**: `circular`, `clip`, `skeleton`, `dots`
- **Usage**: For inline loading indicators

```jsx
import { LoadingSpinner } from '@tms/shared';

<LoadingSpinner 
  variant="circular" 
  size={40} 
  message="Loading data..." 
  color="#053E7F" 
/>
```

### 2. LoadingButton
Enhanced button with built-in loading state:
- **Location**: `packages/shared/src/components/Generic/LoadingButton.jsx`
- **Features**: Automatic spinner, disabled state, loading text
- **Usage**: For form submissions and actions

```jsx
import { LoadingButton } from '@tms/shared';

<LoadingButton
  loading={isSubmitting}
  loadingText="Saving..."
  onClick={handleSubmit}
>
  Save
</LoadingButton>
```

### 3. LoadingOverlay
Overlay component for covering content during loading:
- **Location**: `packages/shared/src/components/Generic/LoadingOverlay.jsx`
- **Features**: Backdrop, transparent option, customizable
- **Usage**: For covering specific sections

```jsx
import { LoadingOverlay } from '@tms/shared';

<LoadingOverlay open={loading} message="Processing...">
  <YourContent />
</LoadingOverlay>
```

### 4. PageLoader
Full-page loading component:
- **Location**: `packages/shared/src/components/Generic/PageLoader.jsx`
- **Features**: Full viewport, customizable height, themed
- **Usage**: For initial page loads and major operations

```jsx
import { PageLoader } from '@tms/shared';

<PageLoader 
  message="Loading dashboard..." 
  height="100vh" 
  variant="circular" 
/>
```

## Implementation Locations

### App-Level Loading States
All main app components now use `PageLoader` for authentication initialization:

- ✅ `apps/customer/src/app/app.tsx`
- ✅ `apps/host/src/app/app.tsx`
- ✅ `apps/vehicle/src/app/app.tsx`
- ✅ `apps/driver/src/app/app.tsx`
- ✅ `apps/transport-order/src/app/app.tsx`

### Page-Level Loading States
Major page components enhanced with proper loading states:

- ✅ `apps/host/src/components/Dashboard.jsx` - Dashboard data loading
- ✅ `apps/customer/src/components/Branch/Branches.jsx` - Branch data loading
- ✅ `apps/vehicle/src/components/CaravanFreshType/Vehicle/VehiclePageV2.jsx` - Vehicle data loading
- ✅ `apps/transport-order/src/components/CaravanFreshType/TransportJob/TransportJobPage.jsx` - Transport job loading

### Form-Level Loading States
Form components enhanced with `LoadingButton`:

- ✅ `apps/vehicle/src/components/CaravanFreshType/Vehicle/VehicleFormV2.jsx` - Vehicle form submission
- ✅ `apps/transport-order/src/components/CaravanFreshType/TransportOrder/OrderForm.jsx` - Order form submission

### File Upload Loading States
Excel upload components already have loading states implemented:

- ✅ `packages/shared/src/components/Generic/ExcelUpload.jsx` - File upload progress
- ✅ Multiple page components with Excel upload functionality

## Loading State Categories

### 1. Authentication Loading
- **Trigger**: When Keycloak is initializing
- **Component**: `PageLoader`
- **Message**: "Initializing authentication..."

### 2. Data Fetching Loading
- **Trigger**: When fetching data from APIs
- **Component**: `PageLoader` or `LoadingOverlay`
- **Message**: Context-specific (e.g., "Loading vehicles...", "Loading orders...")

### 3. Form Submission Loading
- **Trigger**: When submitting forms
- **Component**: `LoadingButton`
- **Message**: Action-specific (e.g., "Saving...", "Creating...", "Updating...")

### 4. File Upload Loading
- **Trigger**: When uploading files
- **Component**: Built-in progress indicators
- **Message**: "Uploading..."

### 5. Search Loading
- **Trigger**: When performing searches
- **Component**: `LoadingOverlay` or inline spinners
- **Message**: "Searching..."

## Best Practices

### 1. Consistent Messaging
- Use descriptive, action-oriented messages
- Include context when possible
- Keep messages concise but informative

### 2. Appropriate Components
- Use `PageLoader` for full-page loading
- Use `LoadingOverlay` for section-specific loading
- Use `LoadingButton` for form submissions
- Use `LoadingSpinner` for inline indicators

### 3. Loading State Management
- Always set loading states before API calls
- Clear loading states in finally blocks
- Handle both success and error scenarios

### 4. User Experience
- Show loading states immediately
- Provide feedback for long operations
- Disable interactive elements during loading
- Use appropriate loading indicators for different contexts

## Color Scheme
All loading components use the consistent color scheme:
- **Primary Color**: `#053E7F` (TMS Blue)
- **Background**: `#f5f5f5` (Light Gray)
- **Text**: Material-UI theme colors

## Accessibility
- Loading components include proper ARIA labels
- Screen reader friendly messages
- Keyboard navigation support
- High contrast color schemes

## Performance Considerations
- Loading components are lightweight
- Minimal re-renders during loading states
- Efficient state management
- Proper cleanup of loading states

## Future Enhancements
- Skeleton loading for better perceived performance
- Progressive loading for large datasets
- Caching strategies to reduce loading times
- Offline loading states
- Retry mechanisms for failed operations

## Testing
- All loading states should be tested
- Verify proper cleanup of loading states
- Test error scenarios
- Validate accessibility compliance
- Performance testing for loading indicators

This implementation ensures a consistent, professional, and user-friendly loading experience across all TMS applications.
