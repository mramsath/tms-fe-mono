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
  Box,
  useMediaQuery,
} from '@mui/material';
import { getTenantColors } from '@tms/shared';

const Table = ({ columns, rows, title, userEmail }) => {
  const tenantColors = getTenantColors(userEmail);
  const labelColor = tenantColors.primaryDark || tenantColors.primary || tenantColors.textPrimary;
  
  // Responsive breakpoints
  const isTabletLandscape = useMediaQuery('(min-width: 851px) and (max-width: 1199px) and (orientation: landscape)');

  // Function to format date for better display
  const formatDate = (dateString) => {
    if (!dateString || dateString === '-' || dateString === 'Not specified') return '-';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString; // Return original if invalid date
      
      // Check if the date has time information (contains 'T' or has time components)
      const hasTime = dateString.includes('T') || date.getHours() !== 0 || date.getMinutes() !== 0;
      
      if (hasTime) {
        // Format as "Oct 18, 2025 4:07 PM" for dates with time
        return date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        });
      } else {
        // Format as "Oct 18, 2025" for dates without time
        return date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });
      }
    } catch {
      return dateString; // Return original if formatting fails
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

    // Special handling for date fields
    if (column.field === 'deliveryDate' || column.field === 'eta' || column.field === 'createdAt' || column.field === 'updatedAt') {
      return (
        <Typography
          variant="body2"
          sx={{
            color: tenantColors.textPrimary,
            fontSize: '0.875rem',
            fontWeight: 500,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}
        >
          {formatDate(value)}
        </Typography>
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
        transition: 'all 0.3s ease',
        display: 'flex',
        flexDirection: 'column',
        height: '100%'
      }}
    >
      {title && (
        <Typography
          variant="h6"
          sx={{ 
            p: 2, 
            borderBottom: `1px solid ${tenantColors.borderLight}`,
            color: labelColor,
            fontWeight: 700,
            transition: 'color 0.3s ease'
          }}
        >
          {title}
        </Typography>
      )}
      {/* Fixed Header */}
      <Box sx={{
        borderBottom: `2px solid ${tenantColors.borderLight}`,
        backgroundColor: tenantColors.backgroundTertiary,
        borderRadius: '12px 12px 0 0'
      }}>
        <MuiTable sx={{ width: '100%', tableLayout: 'fixed' }} aria-label="table header">
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell
                  key={column.field}
                  align={column.align || 'left'}
                  sx={{
                    fontWeight: 700,
                    color: labelColor,
                    borderBottom: 'none',
                    transition: 'color 0.3s ease',
                    backgroundColor: tenantColors.backgroundTertiary,
                    py: 2,
                    // Responsive column widths - optimized for tablet landscape
                    width: isTabletLandscape 
                      ? (column.field === 'id' ? '12%' : 
                         column.field === 'customer' ? '18%' :
                         column.field === 'status' ? '12%' :
                         column.field === 'priority' ? '10%' :
                         column.field === 'branch' ? '18%' :
                         column.field === 'deliveryDate' ? '15%' : 'auto')
                      : (column.field === 'id' ? '15%' : 
                         column.field === 'customer' ? '20%' :
                         column.field === 'status' ? '15%' :
                         column.field === 'priority' ? '12%' :
                         column.field === 'branch' ? '20%' :
                         column.field === 'deliveryDate' ? '18%' : 'auto')
                  }}
                >
                  {column.headerName}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
        </MuiTable>
      </Box>

      {/* Scrollable Body */}
      <TableContainer sx={{ 
        height: 'calc(100% - 60px)', // Subtract header height
        overflowY: 'auto',
        overflowX: 'hidden', // Prevent horizontal scroll
        borderRadius: '0 0 12px 12px'
      }}>
        <MuiTable sx={{ width: '100%', tableLayout: 'fixed' }} aria-label="table body">
          <TableBody>
            {rows.map((row, index) => (
              <TableRow
                key={row.id || index}
                sx={{
                  '&:last-child td, &:last-child th': { border: 0 },
                  transition: 'all 0.3s ease',
                  '&:hover': { 
                    backgroundColor: 'rgba(33, 150, 243, 0.08)', // Better blue hover effect
                    cursor: 'pointer',
                    transform: 'scale(1.01)',
                    boxShadow: '0 2px 8px rgba(33, 150, 243, 0.15)',
                    borderLeft: `3px solid ${tenantColors.primary || '#2196F3'}`
                  },
                }}
              >
                {columns.map((column) => (
                  <TableCell
                    key={`${row.id || index}-${column.field}`}
                    align={column.align || 'left'}
                    sx={{ 
                      py: 1.5,
                      // Match header column widths - responsive for tablet landscape
                      width: isTabletLandscape 
                        ? (column.field === 'id' ? '12%' : 
                           column.field === 'customer' ? '18%' :
                           column.field === 'status' ? '12%' :
                           column.field === 'priority' ? '10%' :
                           column.field === 'branch' ? '18%' :
                           column.field === 'deliveryDate' ? '15%' : 'auto')
                        : (column.field === 'id' ? '15%' : 
                           column.field === 'customer' ? '20%' :
                           column.field === 'status' ? '15%' :
                           column.field === 'priority' ? '12%' :
                           column.field === 'branch' ? '20%' :
                           column.field === 'deliveryDate' ? '18%' : 'auto')
                    }}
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
