import React, { useEffect, useState } from 'react';
import ProductCard from './ProductCard';
import { getAllProducts, deleteProduct } from '../../services/ProductService';
import { Box, Button, useMediaQuery } from '@mui/material';
import { Calendar } from 'primereact/calendar';
import ProductForm from './ProductFormV2';
import { useTranslation } from 'react-i18next';
import AddIcon from '@mui/icons-material/Add';
import { ConfirmationDialog, GenericSearch, OpenFormButton, PaginationComponent, SnackbarComponent } from '@tms/shared';

const ProductPageV2 = () => {
    const [products, setProducts] = useState([]);
    const [totalItems, setTotalItems] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [dateRange, setDateRange] = useState(null);
    const [showProductForm, setShowProductForm] = useState(false);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success',
    });

    const [showConfirm, setShowConfirm] = useState(false);
    const [selectedId, setSelectedId] = useState(null);

    const isMobile = useMediaQuery('(max-width: 885px)'); // Check if the screen width is 850px or less

    const { t } = useTranslation('transportOrder');

    const fetchProducts = async () => {
        try {
            const response = await getAllProducts({
                page: currentPage - 1, // Convert to 0-based for API
                size: pageSize
            });
            setProducts(response.content);
            setTotalItems(response.totalElements);
            setCurrentPage(response.currentPage + 1); // Convert back to 1-based for state
            // setSnackbar({
            //     open: true,
            //     message: 'Products fetched successfully',
            //     severity: 'success',
            // });
        } catch (error) {
            // console.error('Error fetching products:', error);
            // setSnackbar({
            //     open: true,
            //     message: 'Error fetching products',
            //     severity: 'error',
            // });
        }
    };

    useEffect(() => {
        fetchProducts();
    }, [currentPage, pageSize]);

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
    };

    const handlePageSizeChange = (newSize) => {
        setPageSize(newSize);
        setCurrentPage(1); // Reset to first page (1-based) when changing page size
    };

    const openConfirmation = (id) => {
        setSelectedId(id);
        setShowConfirm(true);
    };

    const handleDelete = async (id) => {
        try {
            await deleteProduct(id); // Call the delete service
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
        setSelectedProduct(product); // Set the vehicle to be edited
        setShowProductForm(true); // Show the form
        fetchCategories();
    };

    const handleSearch = (filteredData) => {
        // setFilteredProducts(filteredData);
    };

    if (showProductForm) {
        return <ProductForm product={selectedProduct} />;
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
                        data={products}
                        onSearch={handleSearch}
                        placeholder="Search Products"
                        isMobile={isMobile}
                    />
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

            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'flex-start', overflow: 'auto', padding: '2px' }}>
                {products.length === 0 ? (
                    <Box sx={{ 
                        width: "100%", 
                        display: "flex", 
                        justifyContent: "center", 
                        alignItems: "center",
                        color: "#666",
                        fontSize: "1.1rem"
                    }}>
                        No products found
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
            </div>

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
                message="Do you really want to delete this product?"
                header="Delete Confirmation"
            />
        </div>
    );
};

export default ProductPageV2;