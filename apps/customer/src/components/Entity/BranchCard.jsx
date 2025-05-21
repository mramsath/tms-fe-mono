import React from 'react';
import { Box, Typography } from '@mui/material';

const BranchCard = ({ branch }) => {
    return (
        <Box
            sx={{
                width: '300px',
                padding: '16px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                backgroundColor: '#fff',
            }}
        >
            <Typography variant="h6" sx={{ fontSize: '16px', fontWeight: '500', marginBottom: '8px' }}>
                {branch.name}
            </Typography>
            <Typography variant="body2" sx={{ marginBottom: '4px' }}>
                <strong>Entity:</strong> {branch.entityName}
            </Typography>
            <Typography variant="body2" sx={{ marginBottom: '4px' }}>
                <strong>Location:</strong> {branch.location}
            </Typography>
            <Typography variant="body2" sx={{ marginBottom: '4px' }}>
                <strong>Phone:</strong> {branch.phone}
            </Typography>
            <Typography variant="body2" sx={{ marginBottom: '4px' }}>
                <strong>Email:</strong> {branch.email}
            </Typography>
            <Typography variant="body2" sx={{ marginBottom: '4px' }}>
                <strong>Primary Contact:</strong> {branch.primaryContact}
            </Typography>
            <Typography variant="body2" sx={{ color: branch.status === 'Active' ? 'green' : 'red' }}>
                <strong>Status:</strong> {branch.status}
            </Typography>
        </Box>
    );
};

export default BranchCard;