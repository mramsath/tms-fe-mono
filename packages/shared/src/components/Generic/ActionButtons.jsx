import React from 'react';
import { Box, Button } from '@mui/material';

const ActionButtons = ({ onCancel, onClear, onSave }) => {
    return (
        <Box display="flex" gap={2} p={2} bgcolor={'#F7F7F7'} mt={4}>
            <Button variant="outlined" color="error" onClick={onCancel}>
                Cancel
            </Button>
            <Box gap={2} display="flex" justifyContent="flex-end" width={'100%'}>
                <Button
                    variant="contained"
                    style={{ backgroundColor: 'black', color: 'white' }}
                    onClick={onClear}
                >
                    Clear
                </Button>
                <Button onClick={onSave} variant="contained" color="primary">
                    Save
                </Button>
            </Box>
        </Box>
    );
};

export default ActionButtons;