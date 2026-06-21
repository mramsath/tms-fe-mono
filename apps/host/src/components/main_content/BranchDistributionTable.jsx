import React from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Box,
} from '@mui/material';
import { getTenantColors } from '@tms/shared';

const BranchDistributionTable = ({ data = [], userEmail, fullWidth = false }) => {
  const tenantColors = getTenantColors(userEmail);
  const labelColor = tenantColors.primaryDark || tenantColors.primary || tenantColors.textPrimary;

  if (!data || data.length === 0) {
    return (
      <Paper
        sx={{
          p: 3,
          backgroundColor: tenantColors.cardBackground,
          borderRadius: '12px',
          border: `1px solid ${tenantColors.borderLight}`,
          boxShadow: `0 2px 8px ${tenantColors.shadow}`,
        }}
      >
        <Typography
          variant="body2"
          sx={{ color: tenantColors.textMuted, textAlign: 'center' }}
        >
          No branch data available
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper
      sx={{
        backgroundColor: tenantColors.cardBackground,
        borderRadius: '12px',
        border: `1px solid ${tenantColors.borderLight}`,
        boxShadow: `0 2px 8px ${tenantColors.shadow}`,
        overflow: 'hidden',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
      }}
    >
      <Box sx={{ p: 0.75, borderBottom: `1px solid ${tenantColors.borderLight}` }}>
        <Typography
          variant="subtitle2"
          sx={{
            fontWeight: 600,
            color: labelColor,
            fontSize: '0.75rem'
          }}
        >
          Branch Distribution
        </Typography>
      </Box>
      <TableContainer
        sx={{
          maxHeight: fullWidth ? 360 : 200,
          width: '100%',
          overflowX: 'auto',
        }}
      >
        <Table stickyHeader sx={{ width: '100%', tableLayout: 'auto' }} size="small">
          <TableHead>
            <TableRow>
              <TableCell
                sx={{
                  backgroundColor: tenantColors.cardBackground,
                  color: labelColor,
                  fontWeight: 700,
                  borderBottom: `1px solid ${tenantColors.borderLight}`,
                  fontSize: '0.7rem',
                  py: 0.5,
                  position: 'sticky',
                  top: 0,
                  zIndex: 10,
                }}
              >
                Branch Name
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  backgroundColor: tenantColors.cardBackground,
                  color: labelColor,
                  fontWeight: 700,
                  borderBottom: `1px solid ${tenantColors.borderLight}`,
                  fontSize: '0.7rem',
                  py: 0.5,
                  position: 'sticky',
                  top: 0,
                  zIndex: 10,
                }}
              >
                Total Orders
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  backgroundColor: tenantColors.cardBackground,
                  color: labelColor,
                  fontWeight: 700,
                  borderBottom: `1px solid ${tenantColors.borderLight}`,
                  fontSize: '0.7rem',
                  py: 0.5,
                  position: 'sticky',
                  top: 0,
                  zIndex: 10,
                }}
              >
                Active Orders
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map((branch, index) => (
              <TableRow
                key={branch.branchId || index}
                sx={{
                  '&:hover': {
                    backgroundColor: tenantColors.hover,
                  },
                  '&:last-child td': {
                    borderBottom: 'none',
                  },
                }}
              >
                <TableCell
                  sx={{
                    color: tenantColors.textPrimary,
                    borderBottom: `1px solid ${tenantColors.borderLight}`,
                    fontSize: '0.7rem',
                    py: 0.5
                  }}
                >
                  {branch.branchName || `Branch ${branch.branchId}`}
                </TableCell>
                <TableCell
                  align="right"
                  sx={{
                    color: tenantColors.textPrimary,
                    borderBottom: `1px solid ${tenantColors.borderLight}`,
                    fontWeight: 500,
                    fontSize: '0.7rem',
                    py: 0.5
                  }}
                >
                  {branch.totalOrders || 0}
                </TableCell>
                <TableCell
                  align="right"
                  sx={{
                    color: tenantColors.primary,
                    borderBottom: `1px solid ${tenantColors.borderLight}`,
                    fontWeight: 600,
                    fontSize: '0.7rem',
                    py: 0.5
                  }}
                >
                  {branch.activeOrders || 0}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
};

export default BranchDistributionTable;

