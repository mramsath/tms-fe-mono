/**
 * Typography and color hierarchy for vehicle tracking UI.
 * Critical identifiers → black; accents → tenant primary (sidebar green).
 */
export const getTrackingTypography = (tenantColors = {}) => {
  const primary = tenantColors.primary || '#0e4e97';
  const primaryDark = tenantColors.primaryDark || primary;
  const primaryLight = tenantColors.primaryLight || primary;

  return {
    critical: {
      color: '#111111',
      fontWeight: 700,
    },
    criticalLarge: {
      color: '#111111',
      fontWeight: 800,
      letterSpacing: '0.02em',
    },
    accent: {
      color: primaryDark,
      fontWeight: 600,
    },
    accentLight: {
      color: primaryLight,
      fontWeight: 500,
    },
    label: {
      color: primaryDark,
      fontWeight: 700,
      fontSize: '0.65rem',
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
    },
    body: {
      color: '#333333',
      fontWeight: 500,
    },
    muted: {
      color: tenantColors.textMuted || '#757575',
      fontWeight: 400,
    },
    sectionTitle: {
      color: primaryDark,
      fontWeight: 700,
      fontSize: '0.85rem',
      borderBottom: `2px solid ${primary}30`,
      pb: 0.5,
      display: 'inline-block',
    },
    panelHeaderBg: tenantColors.headerBackground || tenantColors.backgroundTertiary || '#f5f5f5',
    selectedBorder: primary,
    selectedBg: `${primary}14`,
  };
};

export const STATUS_SORT_ORDER = {
  IN_TRANSIT: 0,
  IDLE: 1,
  OFFLINE: 2,
};

export const sortVehiclesByTrackingStatus = (vehicles = []) =>
  [...vehicles].sort(
    (a, b) =>
      (STATUS_SORT_ORDER[a.status] ?? 99) - (STATUS_SORT_ORDER[b.status] ?? 99)
  );

export const getStatusColorForTenant = (status, tenantColors = {}) => {
  const primary = tenantColors.primary || '#2e7d32';
  const map = {
    IN_TRANSIT: tenantColors.success || primary,
    IDLE: tenantColors.warning || '#ed6c02',
    OFFLINE: '#757575',
  };
  return map[status] || map.OFFLINE;
};
