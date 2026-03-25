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
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useTranslation } from 'react-i18next';

const ParameterTable = ({
  parameters,
  onEdit,
  onDelete,
  onToggleReveal,
  showSensitive,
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
              <TableCell sx={{ fontWeight: 600 }}>KeyDescription</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>KeyID (Technical Key)</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>CategoryId</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>KeyValue</TableCell>
              <TableCell align="center" sx={{ fontWeight: 600 }}>
                {t('actions.actions')}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {parameters.map((param) => (
              <TableRow key={param.id} hover>
                <TableCell>{param.paramDescription || '-'}</TableCell>
                <TableCell>{param.paramKey || '-'}</TableCell>
                <TableCell>{param.categoryId || '-'}</TableCell>
                <TableCell>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="body2">
                      {param.isSensitive && !showSensitive[param.id]
                        ? '••••••••••••••••'
                        : param.paramValue}
                    </Typography>
                    {param.isSensitive && (
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleReveal(param.id);
                        }}
                      >
                        {showSensitive[param.id] ? (
                          <VisibilityOffIcon fontSize="small" />
                        ) : (
                          <VisibilityIcon fontSize="small" />
                        )}
                      </IconButton>
                    )}
                  </Box>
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
                  {/* onDelete is passed but maybe not implemented yet in service */}
                  {/* <IconButton
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(param.id);
                    }}
                    size="small"
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton> */}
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
