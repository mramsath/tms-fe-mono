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
  Button,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import Tooltip from '@mui/material/Tooltip';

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
}) => {
  if (!previewData || previewData.length < 2) return null;
  const headers = previewData[0];
  const rows = previewData.slice(1);

  const hasAnyErrors = rows.some(
    (row) => row[row.length - 1] && Object.keys(row[row.length - 1]).length > 0
  );

  return (
    <Box mt={3}>
      <Typography variant="subtitle2" mb={1}>
        Preview & Edit:
      </Typography>
      <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              {headers.map((key, idx) => (
                <TableCell key={idx}>{key}</TableCell>
              ))}
              <TableCell>Actions</TableCell>
              <TableCell>Errors</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, rIdx) => {
              const errors = row[row.length - 1] || {};
              const rowValues = row.slice(0, headers.length);

              return (
                <TableRow key={rIdx}>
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
                          />
                        </TableCell>
                      ))
                    : headers.map((key, cIdx) => {
                        const hasError = errors && errors[key];
                        const cellValue = rowValues[cIdx] ?? '';
                        return (
                          <TableCell
                            key={cIdx}
                            sx={{
                              color: hasError ? 'red' : 'inherit',
                              fontWeight: hasError ? 600 : 'inherit',
                              cursor: hasError ? 'help' : 'default',
                            }}
                          >
                            {hasError ? (
                              <Tooltip title={errors[key]}>
                                <span>{cellValue}</span>
                              </Tooltip>
                            ) : (
                              cellValue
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
                    {errors && Object.values(errors).length > 0
                      ? Object.values(errors).map((err, i) => (
                          <div key={i} style={{ color: 'red', fontSize: 12 }}>
                            {err}
                          </div>
                        ))
                      : null}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <Box mt={2} display="flex" justifyContent="flex-end">
        <Button
          variant="contained"
          color="success"
          onClick={onSendToBackend}
          disabled={previewData.length < 2 || hasAnyErrors}
        >
          Save All
        </Button>
      </Box>
    </Box>
  );
};

export default VehicleExcelTable;
