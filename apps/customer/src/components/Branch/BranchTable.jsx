import React, { useMemo, useState } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Checkbox,
  Tooltip,
  Stack,
  IconButton,
  Chip,
  TableSortLabel,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { getTenantColors } from '@tms/shared';

const getBranchGeofenceName = (branch = {}) => {
  const name =
    branch.geofenceName ||
    branch.addressDTO?.geofenceName ||
    branch.address?.geofenceName ||
    '';

  return name?.toString().trim() || '';
};

const getSortValue = (branch, orderBy) => {
  const contact = branch.primaryContactDTO || {};
  const address = branch.addressDTO || branch.address || {};

  switch (orderBy) {
    case 'branchName':
      return (branch.branchName || '').toLowerCase();
    case 'contact':
      return `${contact.firstName || ''} ${contact.lastName || ''}`
        .trim()
        .toLowerCase();
    case 'email':
      return (contact.email || '').toLowerCase();
    case 'phone':
      return (contact.phoneNumber || '').toLowerCase();
    case 'address':
      return `${address.street || ''} ${address.area || ''} ${address.city || ''}`
        .trim()
        .toLowerCase();
    case 'geofenceName':
      return getBranchGeofenceName(branch).toLowerCase();
    case 'status':
      return branch.active === false ? 'inactive' : 'active';
    default:
      return '';
  }
};

const BranchTable = ({
  branches,
  selectedBranches,
  isSelectionMode,
  allSelected,
  someSelected,
  handleSelectAll,
  handleCheckboxToggle,
  handleView,
  handleUpdate,
  handleDelete,
  userEmail,
}) => {
  const themeColors = getTenantColors(userEmail);
  const [orderBy, setOrderBy] = useState('branchName');
  const [order, setOrder] = useState('asc');

  const handleSort = (column) => {
    if (orderBy === column) {
      setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      return;
    }
    setOrderBy(column);
    setOrder('asc');
  };

  const sortedBranches = useMemo(() => {
    const list = [...branches];
    list.sort((a, b) => {
      const aVal = getSortValue(a, orderBy);
      const bVal = getSortValue(b, orderBy);
      const cmp = aVal.localeCompare(bVal, undefined, {
        sensitivity: 'base',
        numeric: true,
      });
      return order === 'asc' ? cmp : -cmp;
    });
    return list;
  }, [branches, order, orderBy]);

  const sortDirection = (column) =>
    orderBy === column ? order : undefined;

  const headerCell = (column, label, sx = {}) => (
    <TableCell sx={{ fontWeight: 600, ...sx }}>
      <TableSortLabel
        active={orderBy === column}
        direction={sortDirection(column)}
        onClick={() => handleSort(column)}
      >
        {label}
      </TableSortLabel>
    </TableCell>
  );

  return (
    <Box
      sx={{
        width: '100%',
        overflowX: 'auto',
        pr: { xs: 1, sm: 2 },
        '@media (min-width: 820px) and (max-width: 1180px)': {
          pr: 3,
          overflowX: 'auto',
        },
      }}
    >
      <TableContainer
        component={Paper}
        sx={{
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
          borderRadius: 2,
          overflow: 'auto',
          width: '100%',
          maxHeight: 'calc(75vh - 100px)',
        }}
      >
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              {isSelectionMode && (
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={allSelected}
                    indeterminate={someSelected}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    sx={{ color: themeColors.primary }}
                  />
                </TableCell>
              )}
              {headerCell('branchName', 'Branch Name')}
              {headerCell('contact', 'Contact Person')}
              {headerCell('email', 'Email')}
              {headerCell('phone', 'Phone')}
              {headerCell('address', 'Address')}
              {headerCell('geofenceName', 'Geofence')}
              {headerCell('status', 'Status')}
              <TableCell align="center" sx={{ fontWeight: 600 }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedBranches.map((branch) => {
              const isChecked = selectedBranches.some(
                (item) =>
                  (item.id || item.branchId) === (branch.id || branch.branchId)
              );
              const contact = branch.primaryContactDTO || {};
              const address = branch.addressDTO || {};
              const isActive = branch.active !== false;
              const geofenceName = getBranchGeofenceName(branch);
              const hasGeofence = Boolean(branch.geofenceId || geofenceName);

              return (
                <TableRow
                  key={branch.id || branch.branchId}
                  hover
                  onClick={() => handleView(branch)}
                  sx={{ cursor: 'pointer' }}
                >
                  {isSelectionMode && (
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={isChecked}
                        onClick={(e) => e.stopPropagation()}
                        onChange={() =>
                          handleCheckboxToggle(branch.id || branch.branchId)
                        }
                        sx={{ color: themeColors.primary }}
                      />
                    </TableCell>
                  )}
                  <TableCell sx={{ fontWeight: 500 }}>
                    {branch.branchName}
                  </TableCell>
                  <TableCell>
                    {`${contact.firstName || ''} ${contact.lastName || ''}`.trim() ||
                      '-'}
                  </TableCell>
                  <TableCell>{contact.email || '-'}</TableCell>
                  <TableCell>{contact.phoneNumber || '-'}</TableCell>
                  <TableCell>
                    <Tooltip
                      title={`${address.street || ''}, ${address.area || ''}, ${address.city || ''}`.trim()}
                    >
                      <Box
                        sx={{
                          maxWidth: 200,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {`${address.street || ''}, ${address.area || ''}, ${address.city || ''}`.trim() ||
                          '-'}
                      </Box>
                    </Tooltip>
                  </TableCell>
                  <TableCell>
                    {hasGeofence ? (
                      geofenceName || '—'
                    ) : (
                      <Chip
                        label="Not assigned"
                        size="small"
                        color="warning"
                        variant="outlined"
                        sx={{ height: 22, fontSize: '0.7rem' }}
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={isActive ? 'Active' : 'Inactive'}
                      size="small"
                      sx={{
                        backgroundColor: isActive ? '#E8F5E9' : '#FFEBEE',
                        color: isActive ? '#2E7D32' : '#C62828',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                      }}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Stack
                      direction="row"
                      spacing={1}
                      justifyContent="center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Tooltip title="View">
                        <IconButton
                          size="small"
                          onClick={() => handleView(branch)}
                        >
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit">
                        <IconButton
                          size="small"
                          onClick={() => handleUpdate(branch)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          onClick={() =>
                            handleDelete(branch.id || branch.branchId)
                          }
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default BranchTable;
