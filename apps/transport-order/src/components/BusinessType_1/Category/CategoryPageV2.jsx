import React, { useEffect, useState } from 'react';
import CategoryCard from './CategoryCard';
import { getAllCategories, deleteCategory, updateCategory } from '../../../services/CategoryService';
import { Box, Button, useMediaQuery } from '@mui/material';
import { Calendar } from 'primereact/calendar';
import { useTranslation } from 'react-i18next';
import CategoryForm from './CategoryForm';
import AddIcon from '@mui/icons-material/Add';
import { ConfirmationDialog, GenericSearch, OpenFormButton, PaginationComponent, SnackbarComponent, SnackbarComponentMUI } from '@tms/shared';

const CategoryPageV2 = () => {
    const [categories, setCategories] = useState([]);
    const [totalItems, setTotalItems] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [dateRange, setDateRange] = useState(null);
    const [showCategoryForm, setShowCategoryForm] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success',
    });

    const [showConfirm, setShowConfirm] = useState(false);
    const [selectedId, setSelectedId] = useState(null);

    const isMobile = useMediaQuery('(max-width: 885px)');
    const { t } = useTranslation('transportOrder');

    // Helper function to format date
    const formatDate = (date) => {
        if (!date) return null;
        return date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
    };

    const fetchCategories = async () => {
        try {
            const params = {
                page: currentPage - 1, // Convert to 0-based for API
                size: pageSize
            };

            // Add search query
            if (searchQuery.trim()) {
                params.search = searchQuery.trim();
            }

            // Add date range filter
            if (dateRange && dateRange.length === 2) {
                params.startDate = formatDate(dateRange[0]);
                params.endDate = formatDate(dateRange[1]);
            }

            const response = await getAllCategories(params);
            setCategories(response.content);
            setTotalItems(response.totalElements);
            // Don't update currentPage here to avoid loops
        } catch (error) {
            console.error('Error fetching categories:', error);
            // setSnackbar({
            //     open: true,
            //     message: 'Error fetching categories',
            //     severity: 'error',
            // });
        }
    };

    // Main effect - fetch categories when page or pageSize changes
    useEffect(() => {
        fetchCategories();
    }, [currentPage, pageSize]);

    // Debounced search effect
    useEffect(() => {
        const delayedSearch = setTimeout(() => {
            if (currentPage !== 1) {
                setCurrentPage(1); // This will trigger fetchCategories via the main effect
            } else {
                fetchCategories(); // If already on page 1, fetch directly
            }
        }, 500);

        return () => clearTimeout(delayedSearch);
    }, [searchQuery]);

    // Date range effect
    useEffect(() => {
        if (currentPage !== 1) {
            setCurrentPage(1); // This will trigger fetchCategories via the main effect
        } else {
            fetchCategories(); // If already on page 1, fetch directly
        }
    }, [dateRange]);

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
    };

    const handlePageSizeChange = (newSize) => {
        setPageSize(newSize);
        setCurrentPage(1); // Reset to first page when changing page size
    };

    const openConfirmation = (id) => {
        setSelectedId(id);
        setShowConfirm(true);
    };

    const handleDelete = async (id) => {
        try {
            await deleteCategory(id);
            setSnackbar({
                open: true,
                message: 'Category deleted successfully',
                severity: 'success',
            });
            fetchCategories();
        } catch (error) {
            console.error('Error deleting category:', error.response.data.message);
            
            // Check if error is due to foreign key constraint
            const errorMessage = error.response?.data?.message || '';
            let displayMessage = 'Error deleting category: ' + errorMessage;
            
            if (errorMessage.includes('could not execute statement [ERROR: update or delete on table "product" violates foreign key constraint')) {
                displayMessage = "Can't delete this category since it's still referenced by some products. Try removing the products or references first.";
            }
            
            setSnackbar({
                open: true,
                message: displayMessage,
                severity: 'error',
            });
        }
    };

    const handleUpdate = (category) => {
        setSelectedCategory(category);
        setShowCategoryForm(true);
    };

    const handleSearch = (query) => {
        setSearchQuery(query);
    };

    const handleDateRangeChange = (e) => {
        setDateRange(e.value);
    };

    const clearAllFilters = () => {
        setSearchQuery('');
        setDateRange(null);
        setCurrentPage(1);
    };

    if (showCategoryForm) {
        return <CategoryForm category={selectedCategory} />;
    }

    return (
        <Box sx={{
            height: '84vh',
            backgroundColor: '#F7F7F7',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
        }}>
            {/* Header Section with Tabs and Controls */}
            <Box display="flex" flexWrap={'wrap'} justifyContent="space-between" alignItems="center" gap={2} style={{ height: 'auto', position: 'sticky', top: 0, zIndex: 10, backgroundColor: '#F7F7F7' }}>
                {/* Controls Section */}
                <Box display="flex" alignItems="center" width={isMobile ? '100%' : 'auto'} gap={isMobile ? 1 : '16px'}>
                    <Calendar
                        value={dateRange}
                        onChange={handleDateRangeChange}
                        selectionMode="range"
                        placeholder="Select Date Range"
                        showIcon
                        style={{
                            width: isMobile ? '50%' : '250px',
                            borderColor: '#0056b3',
                            color: '#0056b3',
                            backgroundColor: 'transparent',
                        }}
                        inputStyle={{ backgroundColor: '#ffffff', color: '#276CB9' }}
                    />

                    <GenericSearch
                        onSearch={handleSearch}
                        placeholder="Search Categories"
                        isMobile={isMobile}
                        value={searchQuery}
                    />

                    {/* Clear Filters Button */}
                    {(searchQuery || dateRange) && (
                        <Button 
                            variant="outlined" 
                            onClick={clearAllFilters}
                            size="small"
                            sx={{ whiteSpace: 'nowrap' }}
                        >
                            Clear Filters
                        </Button>
                    )}
                </Box>

                <OpenFormButton
                    label={t('categories.newCategory')}
                    onClick={() => setShowCategoryForm(true)}
                    backgroundColor="#0E4E97"
                    color="#FFFFFF"
                    fontSize={{ xs: '9px', md: '12px' }}
                    endIcon={<AddIcon />}
                    sx={{ whiteSpace: 'nowrap' }}
                />
            </Box>

            {/* Content Section */}
            <Box sx={{ flex: 1, overflow: 'auto' }}>
                <Box display="flex" flexWrap="wrap" gap={2} padding={2}>
                    {categories.length === 0 ? (
                        <Box sx={{ 
                            width: "100%", 
                            display: "flex", 
                            justifyContent: "center", 
                            alignItems: "center",
                            color: "#666",
                            fontSize: "1.1rem"
                        }}>
                            {searchQuery || dateRange 
                                ? "No categories found matching your criteria" 
                                : "No categories found"
                            }
                        </Box>
                    ) : (
                        categories.map((category) => (
                            <CategoryCard
                                key={category.id}
                                category={category}
                                onDelete={openConfirmation}
                                onUpdate={handleUpdate}
                            />
                        ))
                    )}
                </Box>
            </Box>

            <PaginationComponent
                totalItems={totalItems}
                pageSize={pageSize}
                currentPage={currentPage}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
                first={currentPage === 1}
                last={currentPage >= Math.ceil(totalItems / pageSize)}
                empty={totalItems === 0}
            />

            <SnackbarComponentMUI
                open={snackbar.open}
                handleClose={() => setSnackbar({ ...snackbar, open: false })}
                message={snackbar.message}
                severity={snackbar.severity}
            />

            <ConfirmationDialog
                visible={showConfirm}
                onAccept={() => handleDelete(selectedId)}
                onReject={() => setShowConfirm(false)}
                message="Do you really want to delete this category?"
                header="Delete Confirmation"
            />
        </Box>
    );
};

export default CategoryPageV2;