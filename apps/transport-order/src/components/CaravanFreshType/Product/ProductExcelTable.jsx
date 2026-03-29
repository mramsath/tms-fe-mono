import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  TextField,
  Box,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import Tooltip from '@mui/material/Tooltip';
import { LoadingButton } from '@tms/shared';
import { useTranslation } from 'react-i18next';

const ProductExcelTable = ({
  previewData,
  editRowIdx,
  setEditRowData,
  editRowData,
  onCancelEdit,
  onDeleteRow,
  onEditRow,
  onSaveRow,
  onSendToBackend,
  uploading = false,
}) => {
  const { t } = useTranslation('transportOrder');
  if (!previewData || previewData.length < 2) return null;
  const headers = previewData[0];
  const rows = previewData.slice(1);

  const hasAnyErrors = rows.some(
    (row) => row[row.length - 1] && Object.keys(row[row.length - 1]).length > 0
  );

  return (
    <Box>
      <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              {headers.map((key, idx) => (
                <TableCell key={idx}>{key}</TableCell>
              ))}
              <TableCell>{t('actions.actions')}</TableCell>
              <TableCell>Errors</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, rIdx) => {
              const errors = row[row.length - 1] || {};
              const rowValues = row.slice(0, headers.length);

              const hasRowErrors = errors && Object.keys(errors).length > 0;

              return (
                <TableRow
                  key={rIdx}
                  sx={{
                    backgroundColor: hasRowErrors ? '#fff3f3' : 'inherit',
                    '&:hover': {
                      backgroundColor: hasRowErrors ? '#ffe8e8' : 'inherit',
                    },
                  }}
                >
                  {editRowIdx === rIdx
                    ? headers.map((key, cIdx) => (
                        <TableCell key={cIdx}>
                          <TextField
                            value={editRowData[cIdx] ?? ''}
                            onChange={(e) => {
                              const updated = [...editRowData];
                              updated[cIdx] = e.target.value;
                              setEditRowData(updated);
                            }}
                            size="small"
                            fullWidth
                          />
                        </TableCell>
                      ))
                    : headers.map((key, cIdx) => {
                        const hasError = errors && errors[key];
                        const cellValue = rowValues[cIdx] ?? '';

                        // Ensure we don't render objects directly in React tree
                        // Render empty objects/arrays as blank string, otherwise stringify
                        const safeCellValue = (() => {
                          if (cellValue === null || cellValue === undefined)
                            return '';
                          if (typeof cellValue === 'object') {
                            if (Array.isArray(cellValue)) {
                              return cellValue.length === 0
                                ? ''
                                : JSON.stringify(cellValue);
                            }
                            return Object.keys(cellValue).length === 0
                              ? ''
                              : JSON.stringify(cellValue);
                          }
                          return String(cellValue);
                        })();

                        return (
                          <TableCell
                            key={cIdx}
                            sx={{
                              color: hasError ? '#d32f2f' : 'inherit',
                              fontWeight: hasError ? 600 : 'inherit',
                              cursor: hasError ? 'help' : 'default',
                              borderLeft: hasError
                                ? '3px solid #d32f2f'
                                : 'none',
                              backgroundColor: hasError ? '#fff5f5' : 'inherit',
                            }}
                          >
                            {hasError ? (
                              <Tooltip
                                title={
                                  typeof errors[key] === 'string'
                                    ? errors[key]
                                    : JSON.stringify(errors[key])
                                }
                                arrow
                              >
                                <Box
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 0.5,
                                  }}
                                >
                                  <span style={{ color: '#d32f2f' }}>⚠</span>
                                  <span>{safeCellValue || ''}</span>
                                </Box>
                              </Tooltip>
                            ) : (
                              safeCellValue || ''
                            )}
                          </TableCell>
                        );
                      })}
                  <TableCell>
                    <Box display="flex" gap={1} alignItems="center">
                      {editRowIdx === rIdx ? (
                        <>
                          <IconButton
                            color="primary"
                            onClick={() => onSaveRow(rIdx)}
                            size="small"
                          >
                            <SaveIcon />
                          </IconButton>
                          <IconButton
                            color="secondary"
                            onClick={onCancelEdit}
                            size="small"
                          >
                            <CancelIcon />
                          </IconButton>
                        </>
                      ) : (
                        <>
                          <IconButton
                            color="primary"
                            onClick={() => onEditRow(rIdx)}
                            size="small"
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            color="error"
                            onClick={() => onDeleteRow(rIdx)}
                            size="small"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    {errors && Object.values(errors).length > 0 ? (
                      <Box sx={{ maxWidth: 200 }}>
                        {Object.entries(errors).map(
                          ([fieldName, errorMessage], i) => (
                            <Box
                              key={i}
                              sx={{
                                color: '#d32f2f',
                                fontSize: 11,
                                mb: 0.5,
                                p: 0.5,
                                backgroundColor: '#fff5f5',
                                borderRadius: 1,
                                border: '1px solid #ffcdd2',
                              }}
                            >
                              <strong>{fieldName}:</strong>{' '}
                              {typeof errorMessage === 'string'
                                ? errorMessage
                                : JSON.stringify(errorMessage)}
                            </Box>
                          )
                        )}
                      </Box>
                    ) : (
                      <Box
                        sx={{
                          color: 'green',
                          fontSize: 11,
                          fontStyle: 'italic',
                        }}
                      >
                        ✓ Valid
                      </Box>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <Box
        mt={2}
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >
        {hasAnyErrors && (
          <Typography
            variant="body2"
            color="error"
            sx={{ fontStyle: 'italic' }}
          >
            Please fix all validation errors before saving. Warnings can be
            ignored.
          </Typography>
        )}
        <LoadingButton
          variant="contained"
          color={hasAnyErrors ? 'error' : 'success'}
          onClick={onSendToBackend}
          disabled={previewData.length < 2 || hasAnyErrors}
          loading={uploading}
          loadingText="Saving..."
          sx={{ ml: 'auto' }}
        >
          {hasAnyErrors ? 'Fix Errors First' : 'Save All'}
        </LoadingButton>
      </Box>
    </Box>
  );
};

export default ProductExcelTable;
