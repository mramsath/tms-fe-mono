import React from 'react';
import { TableCell, TableSortLabel } from '@mui/material';
import { tableHeaderCellSx } from './usersPageStyles';

const SortableUserTableHeader = ({
  label,
  field,
  sortField,
  sortDirection,
  onSort,
  align,
  sx = {},
}) => (
  <TableCell
    align={align}
    sx={{
      ...tableHeaderCellSx,
      ...sx,
    }}
    sortDirection={sortField === field ? sortDirection : false}
  >
    <TableSortLabel
      active={sortField === field}
      direction={sortField === field ? sortDirection : 'asc'}
      onClick={() => onSort(field)}
      sx={{
        '& .MuiTableSortLabel-icon': {
          opacity: sortField === field ? 1 : 0.35,
        },
      }}
    >
      {label}
    </TableSortLabel>
  </TableCell>
);

export default SortableUserTableHeader;
