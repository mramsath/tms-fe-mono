import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Button from '@mui/material/Button';

const FieldSelectionDialog = ({
  open,
  onClose,
  enabledFields,
  searchFields,
  onToggleField,
  onToggleAll,
  groupBy,
  onGroupByChange,
  onApply,
}) => {
  const handleApply = () => {
    if (onApply) {
      onApply();
    }
    if (onClose) {
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 3, p: 1.5 },
      }}
    >
      <DialogTitle sx={{ fontWeight: 700, pb: 1.5 }}>
        Search Options
      </DialogTitle>
      <DialogContent>
        {/* --- Section 1: Customize Search Fields --- */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ fontWeight: 600, mb: 1, color: '#333', fontSize: 16 }}>
            Customize Search Fields
          </Box>
          <Stack spacing={1}>
            <FormControlLabel
              control={
                <Switch
                  checked={enabledFields.length === searchFields.length}
                  onChange={onToggleAll}
                  color="primary"
                />
              }
              label="Select All"
              sx={{ fontWeight: 600, pl: 1 }}
            />
            {searchFields.map((field) => (
              <FormControlLabel
                key={field.value}
                control={
                  <Switch
                    checked={enabledFields.includes(field.value)}
                    onChange={() => onToggleField(field.value)}
                    color="primary"
                  />
                }
                label={field.label}
                sx={{
                  pl: 1,
                  fontWeight: 500,
                  bgcolor: enabledFields.includes(field.value)
                    ? '#e3f2fd'
                    : undefined,
                  borderRadius: 2,
                  transition: 'all 0.2s',
                }}
              />
            ))}
          </Stack>
          <Box sx={{ fontSize: 13, color: '#888', mt: 1 }}>
            Enable one or more fields to include in search.
          </Box>
        </Box>

        {/* --- Section 2: Group By --- */}
        <Box>
          <Box sx={{ fontWeight: 600, mb: 1, color: '#333', fontSize: 16 }}>
            Group By
          </Box>
          <select
            value={groupBy}
            onChange={(e) => onGroupByChange(e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              borderRadius: 6,
              border: '1px solid #ccc',
              fontSize: 15,
              background: '#f8f8f8',
            }}
          >
            <option value="">None</option>
            <option value="location">Location</option>
            {/* Add more group by options as needed */}
          </select>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={handleApply}
          color="primary"
          variant="contained"
          sx={{ borderRadius: 2, minWidth: 100, fontWeight: 600 }}
        >
          Apply
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default FieldSelectionDialog;


