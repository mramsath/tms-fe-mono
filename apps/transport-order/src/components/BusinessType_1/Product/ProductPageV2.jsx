import React, { useEffect, useState } from 'react';
import ProductCard from './ProductCard';
import { getAllProducts, deleteProduct } from '../../../services/ProductService';
import { Box, Button, useMediaQuery } from '@mui/material';
import { Calendar } from 'primereact/calendar';
import ProductForm from './ProductFormV2';
import { useTranslation } from 'react-i18next';
import AddIcon from '@mui/icons-material/Add';
import { ConfirmationDialog, GenericSearch, OpenFormButton, PaginationComponent, SnackbarComponent, SnackbarComponentMUI } from '@tms/shared';

const ProductPageV2 = () => {
    const [products, setProducts] = useState([]);
    const [totalItems, setTotalItems] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [dateRange, setDateRange] = useState(null);
    const [showProductForm, setShowProductForm] = useState(false);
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

    const fetchProducts = async () => {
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

            const response = await getAllProducts(params);
            setProducts(response.content);
            setTotalItems(response.totalElements);
            setCurrentPage(response.currentPage + 1); // Convert back to 1-based for state
        } catch (error) {
            console.error('Error fetching products:', error);
            // setSnackbar({
            //     open: true,
            //     message: 'Error fetching products',
            //     severity: 'error',
            // });
        }
    };

    // Fetch products when filters change
    useEffect(() => {
        fetchProducts();
    }, [currentPage, pageSize, searchQuery, dateRange]);

    // Debounced search - reset to first page when searching
    useEffect(() => {
        const delayedSearch = setTimeout(() => {
            if (currentPage !== 1 && searchQuery) {
                setCurrentPage(1);
            }
        }, 500);

        return () => clearTimeout(delayedSearch);
    }, [searchQuery]);

    // Reset to first page when date range changes
    useEffect(() => {
        if (dateRange && currentPage !== 1) {
            setCurrentPage(1);
        }
    }, [dateRange]);

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
    };

    const handlePageSizeChange = (newSize) => {
        setPageSize(newSize);
        setCurrentPage(1);
    };

    const openConfirmation = (id) => {
        setSelectedId(id);
        setShowConfirm(true);
    };

    const handleDelete = async (id) => {
        try {
            await deleteProduct(id);
            setSnackbar({
                open: true,
                message: 'Product deleted successfully',
                severity: 'success',
            });
            fetchProducts();
        } catch (error) {
            console.error('Error deleting product:', error);
            setSnackbar({
                open: true,
                message: 'Error deleting product: ' + error.response.data.message,
                severity: 'error',
            });
        }
    };

    const handleUpdate = (product) => {
        setSelectedProduct(product);
        setShowProductForm(true);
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

    if (showProductForm) {
        return <ProductForm product={selectedProduct} />;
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
                        placeholder="Search Products"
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
                    label={t('products.newProduct')}
                    onClick={() => setShowProductForm(true)}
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
                    {products.length === 0 ? (
                        <Box sx={{ 
                            width: "100%", 
                            display: "flex", 
                            justifyContent: "center", 
                            alignItems: "center",
                            color: "#666",
                            fontSize: "1.1rem"
                        }}>
                            {searchQuery || dateRange 
                                ? "No products found matching your criteria" 
                                : "No products found"
                            }
                        </Box>
                    ) : (
                        products.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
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
                message="Do you really want to delete this product?"
                header="Delete Confirmation"
            />
        </Box>
    );
};

export default ProductPageV2;