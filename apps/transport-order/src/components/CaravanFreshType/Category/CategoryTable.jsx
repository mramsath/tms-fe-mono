import React from 'react';
import {
    Box,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

const CategoryTable = ({ categories, onView, onEdit, onDelete }) => {
    return (
        <Box
            sx={{
                width: '100%',
                overflowX: 'auto',
                pr: { xs: 1, sm: 2 },
                // iPad Air responsive styling (820px - 1180px width range)
                '@media (min-width: 820px) and (max-width: 1180px)': {
                    pr: 3,
                    overflowX: 'auto',
                    '&::-webkit-scrollbar': {
                        height: '8px',
                    },
                    '&::-webkit-scrollbar-track': {
                        backgroundColor: '#f1f1f1',
                        borderRadius: '4px',
                    },
                    '&::-webkit-scrollbar-thumb': {
                        backgroundColor: '#c1c1c1',
                        borderRadius: '4px',
                        '&:hover': {
                            backgroundColor: '#a8a8a8',
                        },
                    },
                },
            }}
        >
            <TableContainer
                component={Paper}
                sx={{
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                    borderRadius: 2,
                    overflow: 'auto',
                    width: '100%',
                    maxHeight: 'calc(75vh - 100px)',
                    minWidth: {
                        xs: '100%',
                        '@media (min-width: 820px) and (max-width: 1180px)': '800px',
                    },
                }}
            >
                <Table size="small" stickyHeader>
                    <TableHead
                        sx={{
                            backgroundColor: '#f7f9fb',
                            '& .MuiTableCell-root': {
                                backgroundColor: '#f7f9fb',
                            },
                        }}
                    >
                        <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Category Name</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Description</TableCell>
                            <TableCell
                                align="center"
                                sx={{
                                    pr: { xs: 2, sm: 2 },
                                    '@media (min-width: 820px) and (max-width: 1180px)': {
                                        pr: 4,
                                    },
                                    fontWeight: 600,
                                }}
                            >
                                Actions
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {categories.map((category) => (
                            <TableRow
                                key={category.id}
                                hover
                                onClick={() => onView(category.id)}
                                sx={{ cursor: 'pointer' }}
                            >
                                <TableCell>{category.name}</TableCell>
                                <TableCell>{category.description}</TableCell>
                                <TableCell align="center">
                                    <IconButton
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onView(category.id);
                                        }}
                                        size="small"
                                    >
                                        <VisibilityIcon fontSize="small" />
                                    </IconButton>
                                    <IconButton
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onEdit(category);
                                        }}
                                        size="small"
                                    >
                                        <EditIcon fontSize="small" />
                                    </IconButton>
                                    <IconButton
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDelete(category.id);
                                        }}
                                        size="small"
                                    >
                                        <DeleteIcon fontSize="small" />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
};

export default CategoryTable;
