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

// Helper to get union of all keys
function getAllKeys(tableData) {
  if (!tableData || tableData.length < 2) return [];
  const headers = Array.isArray(tableData[0])
    ? tableData[0]
    : Object.keys(tableData[0]);
  const rows = tableData
    .slice(1)
    .map((row) =>
      Array.isArray(row)
        ? row.reduce((acc, val, idx) => ({ ...acc, [headers[idx]]: val }), {})
        : row
    );
  const keySet = new Set(headers);
  rows.forEach((row) => Object.keys(row).forEach((k) => keySet.add(k)));
  return Array.from(keySet);
}

const VehicleExcelTable = ({
  tableData,
  onSendToBackend,
  editRowIdx,
  setEditRowData,
  editRowData,
  onCancelEdit,
  onDeleteRow,
  onEditRow,
  onSaveRow,
}) => {
  // Compute all columns
  const allKeys = getAllKeys(tableData);

  // Convert all rows to objects for easier access
  const rows = tableData
    .slice(1)
    .map((row) =>
      Array.isArray(row)
        ? allKeys.reduce((acc, key, idx) => ({ ...acc, [key]: row[idx] }), {})
        : row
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
              {allKeys.map((key, idx) => (
                <TableCell key={idx}>{key}</TableCell>
              ))}
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((rowObj, rIdx) => (
              <TableRow key={rIdx}>
                {editRowIdx === rIdx + 1
                  ? allKeys.map((key, cIdx) => (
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
                  : allKeys.map((key, cIdx) => (
                      <TableCell key={cIdx}>{rowObj[key] ?? ''}</TableCell>
                    ))}
                <TableCell>
                  <Box display="flex" gap={1} alignItems="center">
                    {editRowIdx === rIdx + 1 ? (
                      <>
                        <IconButton
                          color="primary"
                          onClick={() => onSaveRow(rIdx + 1)}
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
                          onClick={() => onEditRow(rIdx + 1)}
                          size="small"
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          color="error"
                          onClick={() => onDeleteRow(rIdx + 1)}
                          size="small"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </>
                    )}
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Box mt={2} display="flex" justifyContent="flex-end">
        <Button
          variant="contained"
          color="success"
          onClick={onSendToBackend}
          disabled={tableData.length < 2}
        >
          Save All
        </Button>
      </Box>
    </Box>
  );
};

export default VehicleExcelTable;
