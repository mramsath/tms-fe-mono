export const SIDEBAR_WIDTH_STORAGE_KEY = 'tms-sidebar-width';

export const SIDEBAR_DEFAULT_WIDTH = 160;
export const SIDEBAR_COLLAPSED_WIDTH = 56;
export const SIDEBAR_MIN_WIDTH = 140;
export const SIDEBAR_MAX_WIDTH = 320;
/** Gap between sidebar edge and main content */
export const SIDEBAR_CONTENT_GUTTER = 0;

export const readStoredSidebarWidth = () => {
  try {
    const stored = parseInt(
      localStorage.getItem(SIDEBAR_WIDTH_STORAGE_KEY),
      10
    );
    if (
      !Number.isNaN(stored) &&
      stored >= SIDEBAR_MIN_WIDTH &&
      stored <= SIDEBAR_MAX_WIDTH
    ) {
      return stored;
    }
  } catch {
    // ignore storage access issues
  }
  return SIDEBAR_DEFAULT_WIDTH;
};

export const clampSidebarWidth = (width) =>
  Math.min(SIDEBAR_MAX_WIDTH, Math.max(SIDEBAR_MIN_WIDTH, width));

export const getSidebarContentOffset = (collapsed, expandedWidth) =>
  collapsed
    ? SIDEBAR_COLLAPSED_WIDTH + SIDEBAR_CONTENT_GUTTER
    : expandedWidth + SIDEBAR_CONTENT_GUTTER;
