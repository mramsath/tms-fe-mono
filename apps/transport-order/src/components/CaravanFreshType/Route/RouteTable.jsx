import React from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

const RouteTable = ({ routes, onView, onEdit, onDelete, onSelectForBranches }) => {
  return (
    <Box
      sx={{
        width: '100%',
        overflowX: 'auto',
        pr: { xs: 1, sm: 2 },
        // iPad Air responsive styling (820px - 1180px width range)
        '@media (min-width: 820px) and (max-width: 1180px)': {
          pr: 3,
          overflowX: 'auto',
          '&::-webkit-scrollbar': {
            height: '8px',
          },
          '&::-webkit-scrollbar-track': {
            backgroundColor: '#f1f1f1',
            borderRadius: '4px',
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#c1c1c1',
            borderRadius: '4px',
            '&:hover': {
              backgroundColor: '#a8a8a8',
            },
          },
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
          minWidth: {
            xs: '100%',
            '@media (min-width: 820px) and (max-width: 1180px)': '800px',
          },
        }}
      >
        <Table size="small" stickyHeader>
          <TableHead
            sx={{
              backgroundColor: '#f7f9fb',
              '& .MuiTableCell-root': {
                backgroundColor: '#f7f9fb',
              },
            }}
          >
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>ID</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Stop Count</TableCell>
              <TableCell
                align="center"
                sx={{
                  pr: { xs: 2, sm: 2 },
                  '@media (min-width: 820px) and (max-width: 1180px)': {
                    pr: 4,
                  },
                  fontWeight: 600,
                }}
              >
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {routes.map((route) => {
              const displayStops = route.defaultBranchLocationDTOS?.length || route.branches?.length || route.branchLocations?.length || route.defaultBranches?.length || route.branchLocationDTOList?.length || route.branchLocationDTOS?.length || route.stops || route.stopCount || 0;
              return (
                <TableRow
                  key={route.id}
                  hover
                  onClick={() => onSelectForBranches(route)}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell>RT-{route.id}</TableCell>
                  <TableCell>{route.routeName || route.name}</TableCell>
                  <TableCell>
                    <Chip
                      label={route.active ? 'Active' : 'Inactive'}
                      sx={{
                        backgroundColor: route.active ? '#059669' : '#991B1B',
                        color: '#FFFFFF',
                        fontSize: '12px',
                        fontWeight: '600',
                        height: '24px',
                        borderRadius: '4px',
                      }}
                    />
                  </TableCell>
                  <TableCell>{displayStops}</TableCell>
                  <TableCell align="center">
                    <IconButton
                      onClick={(e) => {
                        e.stopPropagation();
                        onView(route);
                      }}
                      size="small"
                    >
                      <VisibilityIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(route);
                      }}
                      size="small"
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(route.id);
                      }}
                      size="small"
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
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

export default RouteTable;