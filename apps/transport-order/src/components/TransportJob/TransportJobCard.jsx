import React from 'react';
import { Box, Typography, IconButton, useMediaQuery } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';

const TransportJobCard = ({ jobId, driverName, vehicleNumber, startDateTime, status }) => {
    // Format the date and time
    const formatDateTime = (dateTime) => {
        const options = {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        };
        const formatted = new Intl.DateTimeFormat('en-US', options).format(new Date(dateTime));
        return formatted.replace(',', ' |'); // Replace the comma with a pipe
    };

    // Media queries for responsive width
    const isSmallScreen = useMediaQuery('(max-width: 616px)');
    const isMediumScreen = useMediaQuery('(max-width: 1050px)');
    const isLargeScreen = useMediaQuery('(max-width: 1320px)');
    const isExtraLargeScreen = useMediaQuery('(max-width: 1580px)');

    const getWidth = () => {
        if (isSmallScreen) return '100%';
        if (isMediumScreen) return '48.7%';
        if (isLargeScreen) return '31.8%';
        if (isExtraLargeScreen) return '23.8%';
        return '19%';
    };

    return (
        <Box
            sx={{
                width: getWidth(),
                height: 'fit-content',
                borderRadius: '8px',
                backgroundColor: '#FFFFFF',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
                fontFamily: 'Lato, sans-serif',
                gap: '8px',
            }}
        >
            <Box display={'flex'} justifyContent={'space-between'} alignItems={'start'}>
                {/* Job ID */}
                <Box
                    sx={{
                        width: 'fit-content',
                        height: 'fit-content',
                    }}
                >
                    <Typography
                        variant="body2"
                        sx={{
                            fontWeight: '400',
                            color: '#4A4A4A',
                            fontSize: '12px',
                        }}
                    >
                        Job ID
                    </Typography>
                    <Typography
                        variant="body1"
                        sx={{
                            fontWeight: '500',
                            color: '#276CB9',
                            fontSize: '12px',
                        }}
                    >
                        {jobId}
                    </Typography>
                </Box>

                {/* Status */}
                <Typography
                    sx={{
                        backgroundColor:
                            status === 'Pending' ? '#FFF3E0' : // Light Orange for Pending
                                status === 'In Progress' ? '#E3F2FD' : // Light Blue for In Progress
                                    status === 'Completed' ? '#E8F5E9' : // Light Green for Completed
                                        '#FFEBEE', // Default Light Red for other statuses
                        color:
                            status === 'Pending' ? '#FB8C00' : // Orange for Pending
                                status === 'In Progress' ? '#1976D2' : // Blue for In Progress
                                    status === 'Completed' ? '#388E3C' : // Green for Completed
                                        '#D32F2F', // Default Red for other statuses
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        textAlign: 'center',
                        width: 'fit-content',
                        height: 'fit-content',
                    }}
                >
                    {status}
                </Typography>
            </Box>



            {/* Driver Name */}
            <Box
                sx={{
                    width: 'fit-content',
                    height: 'fit-content',
                }}
            >
                <Typography
                    variant="body2"
                    sx={{
                        fontWeight: '400',
                        color: '#4A4A4A',
                        fontSize: '12px',
                    }}
                >
                    Driver Name
                </Typography>
                <Typography
                    variant="body1"
                    sx={{
                        fontWeight: '500',
                        color: '#1F1E1E',
                        fontSize: '12px',
                    }}
                >
                    {driverName}
                </Typography>
            </Box>

            {/* Vehicle Number */}
            <Box
                sx={{
                    width: 'fit-content',
                    height: 'fit-content',
                }}
            >
                <Typography
                    variant="body2"
                    sx={{
                        fontWeight: '400',
                        color: '#4A4A4A',
                        fontSize: '12px',
                    }}
                >
                    Vehicle Number
                </Typography>
                <Typography
                    variant="body1"
                    sx={{
                        fontWeight: '500',
                        color: '#1F1E1E',
                        fontSize: '12px',
                    }}
                >
                    {vehicleNumber}
                </Typography>
            </Box>

            <Box display={'flex'} justifyContent={'space-between'} alignItems={'end'}>
                {/* Start Date & Time */}
                <Box
                    sx={{
                        width: 'fit-content',
                        height: 'fit-content',
                    }}
                >
                    <Typography
                        variant="body2"
                        sx={{
                            fontWeight: '400',
                            color: '#4A4A4A',
                            fontSize: '12px',
                        }}
                    >
                        Start Date & Time
                    </Typography>
                    <Typography
                        variant="body1"
                        sx={{
                            fontWeight: '500',
                            color: '#1F1E1E',
                            fontSize: '12px',
                        }}
                    >
                        {formatDateTime(startDateTime)}
                    </Typography>
                </Box>

                {/* Three Dots Icon */}
                <IconButton
                    sx={{
                        color: '#555555',
                        padding: 0, // Removes extra padding
                        width: 'fit-content',
                        height: 'fit-content',
                    }}
                >
                    <MoreVertIcon />
                </IconButton>
            </Box>
        </Box>
    );
};

export default TransportJobCard;