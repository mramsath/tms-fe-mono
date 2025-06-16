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
                {branch.branchName}
            </Typography>

            {/* Primary Contact */}
            {branch.primaryContact && (
                <Box>
                    <Typography variant="caption" sx={{ fontSize: 10, color: '#666', textTransform: 'uppercase' }}>
                        Primary Contact
                    </Typography>
                    <Typography variant="body2" sx={{ fontSize: 12, fontWeight: 500, color: '#333' }}>
                        {branch.primaryContact.firstName} {branch.primaryContact.lastName}
                    </Typography>
                    {branch.primaryContact.email && (
                        <Typography variant="caption" sx={{ fontSize: 11, color: '#555', display: 'block' }}>
                            {branch.primaryContact.email}
                        </Typography>
                    )}
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        {branch.primaryContact.phoneNumber && (
                            <Typography variant="caption" sx={{ fontSize: 11, color: '#555' }}>
                                {branch.primaryContact.phoneNumber}
                            </Typography>
                        )}
                        {branch.primaryContact.altPhoneNumber && (
                            <Typography variant="caption" sx={{ fontSize: 11, color: '#777' }}>
                                | {branch.primaryContact.altPhoneNumber}
                            </Typography>
                        )}
                    </Box>
                </Box>
            )}

            {/* Address */}
            {branch.address && (
                <Box>
                    <Typography variant="caption" sx={{ fontSize: 10, color: '#666', textTransform: 'uppercase' }}>
                        Address
                    </Typography>
                    <Box>
                        {branch.address.street && branch.address.area && (
                            <Typography variant="caption" sx={{ fontSize: 11, color: '#555', display: 'block' }}>
                                {branch.address.street}, {branch.address.area},
                            </Typography>
                        )}
                        {branch.address.city && branch.address.state && (
                            <Typography variant="caption" sx={{ fontSize: 11, color: '#555', display: 'block' }}>
                                {branch.address.city}, {branch.address.state}
                            </Typography>
                        )}
                        {branch.address.country && (
                            <Typography variant="caption" sx={{ fontSize: 11, color: '#555', display: 'block' }}>
                                {branch.address.country}
                            </Typography>
                        )}
                    </Box>
                </Box>
            )}

        </Box>
    );
};

export default BranchCard;