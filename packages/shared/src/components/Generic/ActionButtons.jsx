import React from 'react';
import { Box, Button } from '@mui/material';

const ActionButtons = ({ onCancel, onClear, onSave, onNext, isLastTab = false }) => {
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
                {isLastTab ? (
                    <Button onClick={onSave} variant="contained" color="primary">
                        Save
                    </Button>
                ) : (
                    <Button onClick={onNext} variant="contained" color="primary">
                        Next
                    </Button>
                )}
            </Box>
        </Box>
    );
};

export default ActionButtons;