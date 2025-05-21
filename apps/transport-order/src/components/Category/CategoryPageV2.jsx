import React, { useEffect, useState } from 'react';
import CategoryCard from './CategoryCard';
import { getAllCategories, deleteCategory, updateCategory } from '../../services/CategoryService';
import { Box, Button, InputAdornment, TextField, useMediaQuery } from '@mui/material';
import { Calendar } from 'primereact/calendar';
import SearchIcon from '@mui/icons-material/Search';
import { useTranslation } from 'react-i18next';
import CategoryForm from './CategoryForm';
import AddIcon from '@mui/icons-material/Add';
import { ConfirmationDialog, GenericSearch, OpenFormButton, PaginationComponent, SnackbarComponent } from '@tms/shared';

const CategoryPageV2 = () => {
    const [categories, setCategories] = useState([]);
    const [totalItems, setTotalItems] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [dateRange, setDateRange] = useState(null);
    const [showCategoryForm, setShowCategoryForm] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success',
    });

    const [showConfirm, setShowConfirm] = useState(false);
    const [selectedId, setSelectedId] = useState(null);

    const isMobile = useMediaQuery('(max-width: 885px)');

    const { t } = useTranslation('transportOrder');

    const fetchCategories = async () => {
        try {
            const response = await getAllCategories({
                page: currentPage - 1,
                size: pageSize
            });
            setCategories(response.content);
            setTotalItems(response.totalElements);
            setCurrentPage(response.currentPage + 1);
        } catch (error) {
            console.error('Error fetching categories: ', error);
            setSnackbar({
                open: true,
                message: 'Error fetching categories',
                severity: 'error',
            });
        }
    };

    useEffect(() => {
        fetchCategories();
    }, [currentPage, pageSize]);

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
    };

    const handlePageSizeChange = (newSize) => {
        setPageSize(newSize);
        setCurrentPage(0); // Reset to first page when changing page size
    };

    const openConfirmation = (id) => {
        setSelectedId(id);
        setShowConfirm(true);
    };

    const handleDelete = async (id) => {
        try {
            await deleteCategory(id); // Call the delete service
            setSnackbar({
                open: true,
                message: 'Category deleted successfully',
                severity: 'success',
            });
            fetchCategories();
        } catch (error) {
            console.error('Error deleting category:', error);
            setSnackbar({
                open: true,
                message: 'Error deleting category: ' + error.response.data.message,
                severity: 'error',
            });
        }
    };

    const handleUpdate = (category) => {
        setSelectedCategory(category); // Set the vehicle to be edited
        setShowCategoryForm(true); // Show the form
        fetchCategories();
    };

    const handleSearch = (filteredData) => {
        // setFilteredCategories(filteredData);
    };

    if (showCategoryForm) {
        return <CategoryForm category={selectedCategory} />;
    }

    return (
        <div style={{ height: '82vh', position: 'relative', padding: '0px', backgroundColor: '#F7F7F7', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Header Section with Tabs and Controls */}
            <Box display="flex" flexWrap={'wrap'} justifyContent="space-between" alignItems="center" gap={2} style={{ height: 'auto', position: 'sticky', top: 0, zIndex: 10, backgroundColor: '#F7F7F7' }}>
                {/* Controls Section */}
                <Box display="flex" alignItems="center" width={isMobile ? '100%' : 'auto'} gap={isMobile ? 1 : '16px'}>
                    <Calendar
                        value={dateRange}
                        onChange={(e) => setDateRange(e.value)}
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
                        data={categories}
                        onSearch={handleSearch}
                        placeholder="Search Categories"
                        isMobile={isMobile}
                    />
                </Box>

                {/* New Order Button */}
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

            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'flex-start', alignItems: 'stretch', overflow: 'auto', padding: '2px' }}>
                {categories.length === 0 ? (
                    <Box sx={{ 
                        width: "100%", 
                        display: "flex", 
                        justifyContent: "center", 
                        alignItems: "center",
                        color: "#666",
                        fontSize: "1.1rem"
                    }}>
                        No categories found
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
            </div>

            <PaginationComponent
                totalItems={totalItems}
                pageSize={pageSize}
                currentPage={currentPage}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
                first={currentPage === 0}
                last={currentPage >= Math.ceil(totalItems / pageSize) - 1}
                empty={totalItems === 0}
            />

            <SnackbarComponent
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
        </div>
    );
};

export default CategoryPageV2;