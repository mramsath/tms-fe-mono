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
  Box,
  Typography,
  Tooltip,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import { getFieldConfig } from '../../../utils/vehicleUtils';
import { getDisplayValue } from '../../../validation/vehicleValidation';
import DynamicInputField from '../../shared/DynamicInputField';
import { LoadingButton } from '@tms/shared';

const VehicleExcelTable = ({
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
  if (!previewData || previewData.length < 2) return null;
  const headers = previewData[0];
  const rows = previewData.slice(1);

  // Check if any row has validation errors
  const hasAnyErrors = rows.some((row) => {
    const errors = row[row.length - 1];
    // Only consider it an error if errors object exists and has properties
    return (
      errors && typeof errors === 'object' && Object.keys(errors).length > 0
    );
  });

  return (
    <Box mt={3}>
      <Typography variant="subtitle2" mb={1}>
        Preview & Edit:
      </Typography>

      {/* Error Summary */}
      {/* {hasAnyErrors && (
        <Box 
          sx={{ 
            mb: 2, 
            p: 2, 
            backgroundColor: '#fff3f3', 
            border: '1px solid #ffcdd2',
            borderRadius: 1,
            borderLeft: '4px solid #d32f2f'
          }}
        >
          <Typography variant="subtitle2" color="#d32f2f" sx={{ mb: 1, fontWeight: 600 }}>
            ⚠ Validation Errors Found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Please fix the highlighted errors before saving. Rows with errors are highlighted in red.
          </Typography>
        </Box>
      )} */}

      <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              {headers.map((key, idx) => (
                <TableCell key={idx}>{getFieldConfig(key).label}</TableCell>
              ))}
              <TableCell>Actions</TableCell>
              <TableCell>Errors</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, rIdx) => {
              // Extract errors from the last element of the row (if it exists)
              const errors =
                row[row.length - 1] && typeof row[row.length - 1] === 'object'
                  ? row[row.length - 1]
                  : null;
              const rowValues = row.slice(0, headers.length);

              // Check if this row has any validation errors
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
                          <DynamicInputField
                            fieldName={key}
                            value={editRowData[cIdx] ?? ''}
                            onChange={(newValue) => {
                              const updated = [...editRowData];
                              updated[cIdx] = newValue;
                              setEditRowData(updated);
                            }}
                          />
                        </TableCell>
                      ))
                    : headers.map((key, cIdx) => {
                        const hasError = errors && errors[key];
                        const cellValue = rowValues[cIdx] ?? '';

                        // Ensure cellValue is a string to prevent React child errors
                        const safeCellValue =
                          typeof cellValue === 'string'
                            ? cellValue
                            : String(cellValue || '');
                        const config = getFieldConfig(key);

                        // For dropdown fields, show the label instead of value
                        let displayValue = safeCellValue || '';
                        if (config.type === 'dropdown' && safeCellValue) {
                          const option = config.options.find(
                            (opt) =>
                              opt.value.toLowerCase() ===
                                safeCellValue.toLowerCase() ||
                              opt.label.toLowerCase() ===
                                safeCellValue.toLowerCase()
                          );
                          displayValue = option ? option.label : safeCellValue;
                        }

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
                                    : errors[key] &&
                                      typeof errors[key] === 'object'
                                    ? JSON.stringify(errors[key])
                                    : String(errors[key] || '')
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
                                  <span>{displayValue || ''}</span>
                                </Box>
                              </Tooltip>
                            ) : (
                              displayValue || ''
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
                    {hasRowErrors ? (
                      <Box sx={{ maxWidth: 200 }}>
                        {Object.entries(errors)
                          .filter(
                            ([fieldName, errorMessage]) =>
                              errorMessage &&
                              errorMessage.toString().trim() !== ''
                          )
                          .map(([fieldName, errorMessage], i) => (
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
                                : errorMessage &&
                                  typeof errorMessage === 'object'
                                ? JSON.stringify(errorMessage)
                                : String(errorMessage || '')}
                            </Box>
                          ))}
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
            Please fix all validation errors before saving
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

export default VehicleExcelTable;
