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
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useTranslation } from 'react-i18next';

const ProductTable = ({ products, onView, onEdit, onDelete }) => {
  const { t } = useTranslation('transportOrder');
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
              <TableCell sx={{ fontWeight: 600 }}>{t('products.productName')}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>{t('products.itemCode')}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>{t('products.category')}</TableCell>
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
                {t('actions.actions')}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {products.map((product) => (
              <TableRow
                key={product.id}
                hover
                onClick={() => onView(product.id)}
                sx={{ cursor: 'pointer' }}
              >
                <TableCell>{product.name}</TableCell>
                <TableCell>{product.itemCode}</TableCell>
                <TableCell>{product.categoryName || product.categoryId}</TableCell>
                <TableCell align="center">
                  <IconButton
                    onClick={(e) => {
                      e.stopPropagation();
                      onView(product.id);
                    }}
                    size="small"
                    title={t('actions.view')}
                  >
                    <VisibilityIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(product.id);
                    }}
                    size="small"
                    title={t('actions.edit')}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(product.id);
                    }}
                    size="small"
                    title={t('actions.delete')}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default ProductTable;
