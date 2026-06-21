/** Shared layout and table styling for Users pages — aligned with system GenericSearch / table patterns. */

export const usersPageLayoutSx = {
  width: '100%',
  p: { xs: 1.5, sm: 2 },
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  gap: 1.5,
  bgcolor: 'transparent',
};

export const usersToolbarPaperSx = {
  borderRadius: '12px',
  border: '1px solid',
  borderColor: 'divider',
  p: 2,
  bgcolor: '#fff',
  flexShrink: 0,
  display: 'flex',
  flexDirection: { xs: 'column', sm: 'row' },
  alignItems: { xs: 'stretch', sm: 'center' },
  gap: 1.5,
  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
};

export const usersTableContainerSx = {
  borderRadius: '12px',
  border: '1px solid',
  borderColor: 'divider',
  overflow: 'auto',
  flex: 1,
  minHeight: 0,
  bgcolor: '#fff',
  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
};

export const usersTableSectionSx = {
  flex: 1,
  minHeight: 0,
  display: 'flex',
  flexDirection: 'column',
  gap: 0,
};

export const usersPaginationSx = {
  flexShrink: 0,
  pt: 1,
};

export const tableHeaderCellSx = {
  fontWeight: 700,
  fontSize: '0.72rem',
  letterSpacing: '0.03em',
  textTransform: 'uppercase',
  color: 'text.secondary',
  bgcolor: '#fff',
  borderBottom: '2px solid',
  borderColor: 'divider',
  py: 1.25,
  px: 2,
  whiteSpace: 'nowrap',
  position: 'sticky',
  top: 0,
  zIndex: 2,
};

export const tableBodyCellSx = {
  py: 1.25,
  px: 2,
  borderBottom: '1px solid',
  borderColor: 'divider',
  fontSize: '0.875rem',
  color: 'text.primary',
};

export const tableBodyRowSx = {
  '&:hover': { bgcolor: 'action.hover' },
  '&:last-child td': { borderBottom: 0 },
};

export const getRoleChipSx = (role) => {
  const r = String(role || '').toLowerCase();
  const isAdmin = r === 'admin' || r === 'superadmin';

  return {
    height: 20,
    fontSize: '0.68rem',
    fontWeight: 600,
    borderRadius: '4px',
    bgcolor: 'transparent',
    color: isAdmin ? 'primary.main' : 'text.secondary',
    border: '1px solid',
    borderColor: isAdmin ? 'primary.light' : 'divider',
    '& .MuiChip-label': { px: 0.75, py: 0 },
  };
};

export const neutralChipSx = {
  height: 22,
  fontSize: '0.72rem',
  fontWeight: 600,
  borderRadius: '4px',
  bgcolor: 'transparent',
  color: 'text.primary',
  border: '1px solid',
  borderColor: 'divider',
  '& .MuiChip-label': { px: 0.75 },
};

export const actionIconButtonSx = {
  width: 30,
  height: 30,
  p: 0,
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: '6px',
  color: 'text.secondary',
  '&:hover': {
    bgcolor: 'action.hover',
    color: 'primary.main',
    borderColor: 'primary.light',
  },
};

export const deleteActionIconButtonSx = {
  width: 30,
  height: 30,
  p: 0,
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: '6px',
  color: 'text.secondary',
  '&:hover': {
    bgcolor: '#FEF2F2',
    color: 'error.main',
    borderColor: '#FECACA',
  },
};

export const statLabelSx = {
  color: 'text.secondary',
  fontWeight: 600,
  display: 'block',
  fontSize: '0.65rem',
  letterSpacing: '0.04em',
  textTransform: 'uppercase',
};

export const statValueSx = (tenantColors) => ({
  fontWeight: 700,
  color: tenantColors.primary,
  fontSize: '1.1rem',
  lineHeight: 1.2,
});

export const createUserButtonSx = (tenantColors) => ({
  bgcolor: tenantColors.primary,
  '&:hover': {
    bgcolor: tenantColors.primaryDark || tenantColors.primary,
  },
  textTransform: 'none',
  borderRadius: '8px',
  px: 2,
  height: 40,
  fontWeight: 600,
  fontSize: '0.8125rem',
  boxShadow: 'none',
  whiteSpace: 'nowrap',
});
