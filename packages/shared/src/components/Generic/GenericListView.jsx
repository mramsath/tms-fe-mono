import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Button, Box } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

const GenericListView = ({ fields, data }) => {
    const [currentPage, setCurrentPage] = useState(1);
    const rowsPerPage = 10;

    const totalPages = Math.ceil(data.length / rowsPerPage);
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    const paginatedData = data.slice(startIndex, endIndex);

    const handleNext = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    const handlePrevious = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    return (
        <Box sx={{ position: 'relative' }}>
            <TableContainer component={Paper} sx={{ maxHeight: '480px', overflow: 'auto' }}>
                <Table stickyHeader>
                    <TableHead>
                        <TableRow>
                            {/* Add "No" column as the first column */}
                            <TableCell align="center" sx={{ color: '#534D59', fontWeight: 'bold', bgcolor:'#DDEDFF' }}>
                                NO
                            </TableCell>
                            {fields.map((field) => (
                                <TableCell
                                    key={field.key}
                                    align={field.align || 'left'}
                                    sx={{ color: '#534D59', fontWeight: 'bold', bgcolor:'#DDEDFF' }}
                                >
                                    {field.label.toUpperCase()} {/* Convert header names to uppercase */}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {paginatedData.map((row, rowIndex) => (
                            <TableRow
                                key={rowIndex}
                                sx={{ backgroundColor: '#F9FAFC' }} // Set background color for each row
                            >
                                {/* Add "No" column value */}
                                <TableCell align="center">{startIndex + rowIndex + 1}</TableCell>
                                {fields.map((field) => (
                                    <TableCell key={field.key} align={field.align || 'left'}>
                                        {field.render ? field.render(row[field.key], row) : row[field.key]}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            {/* Fixed Footer */}
            <Paper
                // elevation={3} // Add shadow effect to the footer
                sx={{
                    position: 'sticky',
                    bottom: 0,
                    backgroundColor: '#DDEDFF',
                    padding: '8px 16px',
                    display: 'flex',
                    justifyContent: 'end',
                    alignItems: 'center',
                    borderTop: 'none', // Remove border between footer and table
                    borderBottomLeftRadius: '8px', // Add bottom-left radius
                    borderBottomRightRadius: '8px', // Add bottom-right radius
                    borderTopLeftRadius: '0px', // Remove top-left radius
                    borderTopRightRadius: '0px', // Remove top-right radius
                }}
            >
                <span style={{ marginRight: '46px' }}>
                    {startIndex + 1}-{Math.min(endIndex, data.length)} of {data.length}
                </span>
                <Button onClick={handlePrevious} disabled={currentPage === 1}>
                    <ChevronLeftIcon />
                </Button>
                <Button onClick={handleNext} disabled={currentPage === totalPages}>
                    <ChevronRightIcon />
                </Button>
            </Paper>
        </Box>
    );
};

GenericListView.propTypes = {
    fields: PropTypes.arrayOf(
        PropTypes.shape({
            key: PropTypes.string.isRequired,
            label: PropTypes.string.isRequired,
            align: PropTypes.oneOf(['left', 'right', 'center']),
            render: PropTypes.func, // Optional custom render function
        })
    ).isRequired,
    data: PropTypes.arrayOf(PropTypes.object).isRequired,
};

export default GenericListView;