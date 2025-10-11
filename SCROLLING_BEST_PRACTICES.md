# Scrolling Best Practices for TMS Frontend

## Overview
This document outlines the proper scrolling patterns implemented across the TMS frontend applications to prevent nested scrolling issues and ensure a consistent user experience.

## Core Principles

### 1. Root Container Never Scrolls
- The main root div (`#root`) should never scroll
- Body and HTML elements are locked with `overflow: hidden` and `position: fixed`
- Only internal content containers should handle scrolling

### 2. Proper Container Hierarchy
```
#root (100vh, overflow: hidden)
├── App Container (100vh, overflow: hidden, flex column)
    ├── Header (fixed height, flex-shrink: 0)
    └── Content Area (flex: 1, overflow: hidden)
        └── Scrollable Content (overflow: auto, custom-scrollbar)
```

## Implementation Details

### Global CSS Reset
The global CSS file (`packages/shared/src/styles/global.css`) includes:
- Body and HTML locked with `overflow: hidden` and `position: fixed`
- Root container set to `100vh` with `overflow: hidden`
- Custom scrollbar styling for internal containers

### App Structure Pattern
Each app follows this pattern:

```jsx
<Box sx={{ 
  height: '100vh',
  width: '100vw',
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column'
}}>
  {/* Header - Fixed height, no scroll */}
  <Box sx={{
    height: '64px', // or appropriate height
    flexShrink: 0,
    // ... other header styles
  }}>
    {/* Header content */}
  </Box>

  {/* Content Area - Flexible, handles scrolling */}
  <Box sx={{ 
    flex: 1,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    minHeight: 0 // Important for flex shrinking
  }}>
    {/* Scrollable content goes here */}
  </Box>
</Box>
```

### Content Container Pattern
For scrollable content areas:

```jsx
<Box sx={{
  flex: 1,
  overflow: 'auto',
  height: '100%',
  // ... other styles
}} className="custom-scrollbar">
  {/* Content that can scroll */}
</Box>
```

## Key CSS Classes

### `.custom-scrollbar`
Provides consistent, styled scrollbars across all scrollable containers:
- Thin scrollbars (6px width)
- Subtle colors with hover effects
- Rounded corners
- Smooth transitions

### `.no-scroll`
Utility class to prevent scrolling on specific elements:
```css
.no-scroll {
  overflow: hidden !important;
}
```

### `.scroll-container`
For containers that should handle scrolling:
```css
.scroll-container {
  overflow: auto;
  height: 100%;
  width: 100%;
}
```

## Best Practices

### ✅ Do's
1. **Always use the container hierarchy pattern** - Root → App → Header + Content
2. **Set explicit heights** - Use `100vh` for root, calculated heights for content areas
3. **Use flexbox properly** - `flex: 1` for content areas, `flexShrink: 0` for fixed elements
4. **Apply custom scrollbar styling** - Use the `custom-scrollbar` class
5. **Set `minHeight: 0`** - Important for flex containers to shrink properly
6. **Use `overflow: hidden`** on parent containers to prevent nested scrolling

### ❌ Don'ts
1. **Don't let the root container scroll** - This creates the main scrolling issue
2. **Don't use `minHeight: 100vh`** on content areas - Use calculated heights instead
3. **Don't mix different scrolling patterns** - Be consistent across all apps
4. **Don't forget `minHeight: 0`** on flex containers - This prevents proper shrinking
5. **Don't use `overflow: auto`** on root or main app containers

## Common Issues and Solutions

### Issue: Multiple Scrollbars
**Problem**: Multiple containers have `overflow: auto`, creating nested scrollbars
**Solution**: Only the innermost content container should have `overflow: auto`

### Issue: Content Not Scrolling
**Problem**: Content is cut off and doesn't scroll
**Solution**: Ensure the scrollable container has a defined height and `overflow: auto`

### Issue: Header Disappears on Scroll
**Problem**: Header scrolls out of view
**Solution**: Use `flexShrink: 0` on the header and proper flex layout

### Issue: Content Area Too Tall
**Problem**: Content area extends beyond viewport
**Solution**: Use `flex: 1` and `minHeight: 0` on content containers

## Testing Checklist

When implementing or updating scrolling behavior:

- [ ] Root container (`#root`) has `overflow: hidden`
- [ ] App container uses `100vh` height and `overflow: hidden`
- [ ] Header has fixed height and `flexShrink: 0`
- [ ] Content area uses `flex: 1` and `overflow: hidden`
- [ ] Only scrollable content containers have `overflow: auto`
- [ ] Custom scrollbar styling is applied
- [ ] No nested scrolling occurs
- [ ] Content scrolls smoothly within its container
- [ ] Header remains fixed during content scroll

## Migration Guide

When updating existing components:

1. **Update root containers** to use the new pattern
2. **Remove `minHeight: 100vh`** from content areas
3. **Add proper flex properties** to containers
4. **Apply custom scrollbar styling** to scrollable areas
5. **Test scrolling behavior** across different screen sizes

## Examples

### Before (Problematic)
```jsx
<Box sx={{ minHeight: '100vh' }}>
  <Header />
  <Box sx={{ minHeight: 'calc(100vh - 64px)' }}>
    {/* Content that might create nested scrolling */}
  </Box>
</Box>
```

### After (Correct)
```jsx
<Box sx={{ 
  height: '100vh',
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column'
}}>
  <Box sx={{ height: '64px', flexShrink: 0 }}>
    <Header />
  </Box>
  <Box sx={{ 
    flex: 1,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    minHeight: 0
  }}>
    <Box sx={{ 
      flex: 1,
      overflow: 'auto'
    }} className="custom-scrollbar">
      {/* Scrollable content */}
    </Box>
  </Box>
</Box>
```

This pattern ensures consistent, predictable scrolling behavior across all applications in the TMS frontend monorepo.
