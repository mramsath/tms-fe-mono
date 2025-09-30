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

const Table = ({ columns, rows, title }) => {
  // Function to get row background color based on status
  const getRowBackgroundColor = (status) => {
    if (!status) return 'transparent';
    
    const normalizedStatus = status.toUpperCase();
    
    switch (normalizedStatus) {
      case 'PENDING':
        return 'rgba(255, 193, 7, 0.1)'; // Light amber/yellow
      case 'IN_PROGRESS':
        return 'rgba(33, 150, 243, 0.1)'; // Light blue
      case 'COMPLETED':
        return 'rgba(76, 175, 80, 0.1)'; // Light green
      default:
        return 'transparent';
    }
  };

  // Function to render cell content based on field type
  const renderCellContent = (row, column) => {
    const value = row[column.field];

    // Special handling for status field
    if (column.field === 'status') {
      let color = 'default';

      // Handle both old and new status formats
      if (value === 'Completed' || value === 'COMPLETED') {
        color = 'success';
      } else if (value === 'In Progress' || value === 'IN_PROGRESS') {
        color = 'primary';
      } else if (value === 'Pending' || value === 'PENDING') {
        color = 'warning';
      }

      return (
        <Chip
          label={value}
          color={color}
          size="small"
          sx={{ fontWeight: 500 }}
        />
      );
    }

    return value;
  };

  return (
    <Paper
      elevation={1}
      sx={{
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        overflow: 'hidden',
      }}
    >
      {title && (
        <Typography
          variant="h6"
          sx={{ p: 2, borderBottom: '1px solid rgba(0, 0, 0, 0.12)' }}
        >
          {title}
        </Typography>
      )}
      <TableContainer>
        <MuiTable sx={{ minWidth: 650 }} aria-label="simple table">
          <TableHead>
            <TableRow sx={{ backgroundColor: 'rgba(0, 0, 0, 0.04)' }}>
              {columns.map((column) => (
                <TableCell
                  key={column.field}
                  align={column.align || 'left'}
                  sx={{
                    fontWeight: 600,
                    color: 'text.secondary',
                    borderBottom: '2px solid rgba(0, 0, 0, 0.12)',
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
                  transition: 'background-color 0.2s ease-in-out',
                  '&:hover': { 
                    backgroundColor: 'rgba(0, 0, 0, 0.08)',
                    cursor: 'pointer'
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
