import React from 'react';
import { Box, Pagination, Select, MenuItem, FormControl, InputLabel, CircularProgress, Typography } from '@mui/material';

const PaginationComponent = ({ 
    totalItems, 
    pageSize, 
    currentPage, 
    onPageChange, 
    onPageSizeChange,
    pageSizeOptions = [3, 6, 10, 20, 50, 100],
    isLoading = false,
    first = true,
    last = false,
    empty = false
}) => {
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

    const handlePageChange = (event, newPage) => {
        if (isLoading) return;
        onPageChange(newPage); // Pass 1-based page number to parent
    };

    const handlePageSizeChange = (event) => {
        if (isLoading) return;
        onPageSizeChange(event.target.value);
    };

    if (empty) {
        return null;
    }

    return (
        <Box 
            sx={{ 
                display: 'grid',
                gridTemplateColumns: { 
                    xs: '1fr', 
                    sm: '1fr auto 1fr' 
                },
                gap: 2,
                alignItems: 'center',
                padding: { xs: '12px 8px', md: '12px' },
                backgroundColor: '#F7F7F7',
                borderTop: '1px solid #E0E0E0',
                position: 'relative'
            }}
        >
            {isLoading && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: 'rgba(255, 255, 255, 0.7)',
                        zIndex: 1
                    }}
                >
                    <CircularProgress size={24} />
                </Box>
            )}

            {/* Page Size Selector */}
            <Box sx={{ justifySelf: { sm: 'start' } }}>
                <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel id="page-size-label">Items per page</InputLabel>
                    <Select
                        labelId="page-size-label"
                        value={pageSize}
                        label="Items per page"
                        onChange={handlePageSizeChange}
                        disabled={isLoading}
                    >
                        {pageSizeOptions.map((size) => (
                            <MenuItem key={size} value={size}>
                                {size}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </Box>

            {/* Pagination - Center */}
            <Box sx={{ justifySelf: 'center', gridColumn: { xs: '1', sm: '2' } }}>
                <Pagination
                    count={totalPages}
                    page={currentPage}
                    onChange={handlePageChange}
                    color="primary"
                    showFirstButton
                    showLastButton
                    disabled={isLoading}
                />
            </Box>

            {/* Items Count - Right */}
            <Box sx={{ justifySelf: { sm: 'end' }, gridColumn: { xs: '1', sm: '3' } }}>
                <Typography variant="body2" color="text.secondary">
                    Showing {first ? 1 : ((currentPage - 1) * pageSize) + 1} to {last ? totalItems : currentPage * pageSize} of {totalItems} items
                </Typography>
            </Box>
        </Box>
    );
};

export default PaginationComponent;