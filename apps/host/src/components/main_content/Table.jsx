import React from 'react';
import {
  Table as MuiTable,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Chip,
} from '@mui/material';
import { getTenantColors } from '@tms/shared';

const Table = ({ columns, rows, title, userEmail }) => {
  const tenantColors = getTenantColors(userEmail);
  // Function to get row background color based on status
  const getRowBackgroundColor = (status) => {
    if (!status) return 'transparent';
    
    const normalizedStatus = status.toUpperCase();
    
    switch (normalizedStatus) {
      case 'PENDING':
        return tenantColors.warning + '20'; // Light warning color
      case 'IN_PROGRESS':
        return tenantColors.info + '20'; // Light info color
      case 'COMPLETED':
        return tenantColors.success + '20'; // Light success color
      default:
        return 'transparent';
    }
  };

  // Function to render cell content based on field type
  const renderCellContent = (row, column) => {
    const value = row[column.field];

    // Special handling for status field
    if (column.field === 'status') {
      let chipColor = tenantColors.textMuted;
      let backgroundColor = tenantColors.surface;

      // Handle both old and new status formats
      if (value === 'Completed' || value === 'COMPLETED') {
        chipColor = tenantColors.success;
        backgroundColor = tenantColors.success + '20';
      } else if (value === 'In Progress' || value === 'IN_PROGRESS') {
        chipColor = tenantColors.info;
        backgroundColor = tenantColors.info + '20';
      } else if (value === 'Pending' || value === 'PENDING') {
        chipColor = tenantColors.warning;
        backgroundColor = tenantColors.warning + '20';
      }

      return (
        <Chip
          label={value}
          size="small"
          sx={{ 
            fontWeight: 500,
            color: chipColor,
            backgroundColor: backgroundColor,
            border: `1px solid ${chipColor}30`,
            transition: 'all 0.3s ease'
          }}
        />
      );
    }

    return value;
  };

  return (
    <Paper
      elevation={1}
      sx={{
        borderRadius: '12px',
        boxShadow: `0 2px 8px ${tenantColors.shadow}`,
        border: `1px solid ${tenantColors.borderLight}`,
        overflow: 'hidden',
        backgroundColor: tenantColors.cardBackground,
        transition: 'all 0.3s ease'
      }}
    >
      {title && (
        <Typography
          variant="h6"
          sx={{ 
            p: 2, 
            borderBottom: `1px solid ${tenantColors.borderLight}`,
            color: tenantColors.textPrimary,
            transition: 'color 0.3s ease'
          }}
        >
          {title}
        </Typography>
      )}
      <TableContainer>
        <MuiTable sx={{ minWidth: 650 }} aria-label="simple table">
          <TableHead>
            <TableRow sx={{ backgroundColor: tenantColors.backgroundTertiary }}>
              {columns.map((column) => (
                <TableCell
                  key={column.field}
                  align={column.align || 'left'}
                  sx={{
                    fontWeight: 600,
                    color: tenantColors.textMuted,
                    borderBottom: `2px solid ${tenantColors.borderLight}`,
                    transition: 'color 0.3s ease'
                  }}
                >
                  {column.headerName}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, index) => (
              <TableRow
                key={row.id || index}
                sx={{
                  '&:last-child td, &:last-child th': { border: 0 },
                  backgroundColor: getRowBackgroundColor(row.status),
                  transition: 'all 0.3s ease',
                  '&:hover': { 
                    backgroundColor: tenantColors.hover,
                    cursor: 'pointer',
                    transform: 'scale(1.01)'
                  },
                }}
              >
                {columns.map((column) => (
                  <TableCell
                    key={`${row.id || index}-${column.field}`}
                    align={column.align || 'left'}
                    sx={{ py: 1.5 }}
                  >
                    {renderCellContent(row, column)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </MuiTable>
      </TableContainer>
    </Paper>
  );
};

export default Table;
