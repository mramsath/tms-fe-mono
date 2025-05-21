import React from 'react';
import { Box, useMediaQuery, useTheme } from '@mui/material';

const StatusIndicators = ({ statuses, selectedStatus, handleStatusClick }) => {
    const theme = useTheme();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down('md')); // For screens smaller than 'md'

    return (
        <Box
            display="flex"
            flexDirection={isSmallScreen ? 'column' : 'row'}
            gap="16px"
            width={isSmallScreen ? '50%' : 'auto'}
        >
            {statuses.map(({ status, count }, index) => (
                <Box
                    key={index}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '6px 8px',
                        borderRadius: '20px',
                        border: `1px solid ${selectedStatus === status ? 'transparent' : '#0056b3'}`,
                        backgroundColor: selectedStatus === status ? '#DDEDFF' : '#ffffff',
                        color: selectedStatus === status ? '#003c8f' : '#0056b3',
                        cursor: 'pointer',
                    }}
                    onClick={() => handleStatusClick(status)}
                >
                    <span style={{ marginRight: '8px', fontSize: isSmallScreen ? '10px' : '13px' }}>{status}</span>
                    <span
                        style={{
                            backgroundColor: selectedStatus === status ? '#0E4E97' : '#276CB9',
                            color: '#F7F7F7',
                            borderRadius: '50%',
                            padding: '4px 8px',
                            fontSize: isSmallScreen ? '9px' : '12px',
                        }}
                    >
                        {count}
                    </span>
                </Box>
            ))}
        </Box>
    );
};

export default StatusIndicators;