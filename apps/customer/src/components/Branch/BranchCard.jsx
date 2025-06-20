import React from 'react';
import { Box, Typography } from '@mui/material';

const BranchCard = ({ branch }) => {
    return (
        <Box
            sx={{
                width: { xs: '100%', sm: '48%', md: '23%', lg: '19%' },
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
            {branch.primaryContactDTO && (
                <Box>
                    <Typography variant="caption" sx={{ fontSize: 10, color: '#666', textTransform: 'uppercase' }}>
                        Primary Contact
                    </Typography>
                    <Typography variant="body2" sx={{ fontSize: 12, fontWeight: 500, color: '#333' }}>
                        {branch.primaryContactDTO.firstName} {branch.primaryContactDTO.lastName}
                    </Typography>
                    {branch.primaryContactDTO.email && (
                        <Typography variant="caption" sx={{ fontSize: 11, color: '#555', display: 'block' }}>
                            {branch.primaryContactDTO.email}
                        </Typography>
                    )}
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        {branch.primaryContactDTO.phoneNumber && (
                            <Typography variant="caption" sx={{ fontSize: 11, color: '#555' }}>
                                {branch.primaryContactDTO.phoneNumber}
                            </Typography>
                        )}
                        {branch.primaryContactDTO.altPhoneNumber && (
                            <Typography variant="caption" sx={{ fontSize: 11, color: '#777' }}>
                                | {branch.primaryContactDTO.altPhoneNumber}
                            </Typography>
                        )}
                    </Box>
                </Box>
            )}

            {/* AddressDTO */}
            {branch.addressDTO && (
                <Box>
                    <Typography variant="caption" sx={{ fontSize: 10, color: '#666', textTransform: 'uppercase' }}>
                        AddressDTO
                    </Typography>
                    <Box>
                        {branch.addressDTO.street && branch.addressDTO.area && (
                            <Typography variant="caption" sx={{ fontSize: 11, color: '#555', display: 'block' }}>
                                {branch.addressDTO.street}, {branch.addressDTO.area},
                            </Typography>
                        )}
                        {branch.addressDTO.city && branch.addressDTO.state && (
                            <Typography variant="caption" sx={{ fontSize: 11, color: '#555', display: 'block' }}>
                                {branch.addressDTO.city}, {branch.addressDTO.state}
                            </Typography>
                        )}
                        {branch.addressDTO.country && (
                            <Typography variant="caption" sx={{ fontSize: 11, color: '#555', display: 'block' }}>
                                {branch.addressDTO.country}
                            </Typography>
                        )}
                    </Box>
                </Box>
            )}

        </Box>
    );
};

export default BranchCard;