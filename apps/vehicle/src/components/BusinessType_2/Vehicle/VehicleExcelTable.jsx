import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  TextField,
} from '@mui/material';

import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
const VehicleExcelTable = ({
  tableData,
  handleSendToBackend,
  editRowIdx,
  setEditRowData,
  editRowData,
  handleCancelEdit,
  handleDeleteRow,
  handleEditRow,
  handleSaveRow,
}) => {
  return (
    <Box mt={3}>
      <Typography variant="subtitle2" mb={1}>
        Preview & Edit:
      </Typography>
      <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              {tableData[0].map((cell, idx) => (
                <TableCell key={idx}>{cell}</TableCell>
              ))}
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {tableData.slice(1).map((row, rIdx) => (
              <TableRow key={rIdx}>
                {editRowIdx === rIdx + 1
                  ? row.map((cell, cIdx) => (
                      <TableCell key={cIdx}>
                        <TextField
                          value={editRowData[cIdx]}
                          onChange={(e) => {
                            const updated = [...editRowData];
                            updated[cIdx] = e.target.value;
                            setEditRowData(updated);
                          }}
                          size="small"
                        />
                      </TableCell>
                    ))
                  : row.map((cell, cIdx) => (
                      <TableCell key={cIdx}>{cell}</TableCell>
                    ))}
                <TableCell>
                  <Box display="flex" gap={1} alignItems="center">
                    {editRowIdx === rIdx + 1 ? (
                      <>
                        <IconButton
                          color="primary"
                          onClick={() => handleSaveRow(rIdx + 1)}
                          size="small"
                        >
                          <SaveIcon />
                        </IconButton>
                        <IconButton
                          color="secondary"
                          onClick={handleCancelEdit}
                          size="small"
                        >
                          <CancelIcon />
                        </IconButton>
                      </>
                    ) : (
                      <>
                        <IconButton
                          color="primary"
                          onClick={() => handleEditRow(rIdx + 1)}
                          size="small"
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          color="error"
                          onClick={() => handleDeleteRow(rIdx + 1)}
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
          onClick={handleSendToBackend}
          disabled={tableData.length < 2}
        >
          Save All
        </Button>
      </Box>
    </Box>
  );
};

export default VehicleExcelTable;
