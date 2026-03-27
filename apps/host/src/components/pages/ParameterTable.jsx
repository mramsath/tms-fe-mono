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
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useTranslation } from 'react-i18next';

const ParameterTable = ({
  parameters,
  categories,
  getCategoryName,
  onEdit,
  onDelete,
}) => {
  const { t } = useTranslation('transportOrder');

  return (
    <Box
      sx={{
        width: '100%',
        overflowX: 'auto',
        pr: { xs: 1, sm: 2 },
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
          <TableHead
            sx={{
              backgroundColor: '#f7f9fb',
              '& .MuiTableCell-root': {
                backgroundColor: '#f7f9fb',
              },
            }}
          >
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Module</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Description</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Key ID (Technical Key)</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Value</TableCell>
              <TableCell align="center" sx={{ fontWeight: 600 }}>
                {t('actions.actions')}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {parameters.map((param) => (
              <TableRow key={param.id} hover>
                <TableCell>{getCategoryName(param.categoryId)}</TableCell>
                <TableCell>{param.paramDescription || '-'}</TableCell>
                <TableCell>{param.paramKey || '-'}</TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {param.paramValue || '-'}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <IconButton
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(param);
                    }}
                    size="small"
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(param);
                    }}
                    size="small"
                    color="error"
                  >
                    <DeleteOutlineIcon fontSize="small" />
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

export default ParameterTable;
