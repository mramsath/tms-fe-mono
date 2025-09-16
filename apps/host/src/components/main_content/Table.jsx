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
  // Function to render cell content based on field type
  const renderCellContent = (row, column) => {
    const value = row[column.field];

    // Special handling for status field
    if (column.field === 'status') {
      let color = 'default';

      if (value === 'Completed') {
        color = 'success';
      } else if (value === 'In Progress') {
        color = 'primary';
      } else if (value === 'Pending') {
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
                  transition: 'background-color 0.2s ease-in-out',
                  '&:hover': { 
                    backgroundColor: 'rgba(0, 0, 0, 0.04)',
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
