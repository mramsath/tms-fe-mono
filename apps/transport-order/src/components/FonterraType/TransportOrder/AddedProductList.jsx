import React from 'react';
import { Box, Button, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close'; // Import the Close icon
import { useTranslation } from 'react-i18next';

const AddedProductList = ({
  formik,
  editingProductIndex,
  setEditingProductIndex,
  categories = [],
  products = [],
  allProducts = [],
}) => {
  const { t } = useTranslation('transportOrder');

  const handleEditProduct = (packageIndex, productIndex) => {
    setEditingProductIndex({ packageIndex, productIndex });
  };

  const handleRemoveProduct = (packageIndex, productIndex) => {
    const updatedPackages = [...formik.values.packageCreateDTOS];
    updatedPackages[packageIndex].transportItemCreateDTOS = updatedPackages[
      packageIndex
    ].transportItemCreateDTOS.filter((_, i) => i !== productIndex);

    formik.setFieldValue('packageCreateDTOS', updatedPackages);

    if (
      editingProductIndex?.packageIndex === packageIndex &&
      editingProductIndex?.productIndex === productIndex
    ) {
      setEditingProductIndex(null);
    }
  };

  return (
    <>
      <Box mb={2} mt={2}>
        <Typography variant="subtitle1" fontWeight={600}>
          {t('orders.productList')}
        </Typography>
      </Box>

      {formik.values.packageCreateDTOS.map((pkg, packageIndex) => (
        <Box key={packageIndex} mb={3}>
          {/* ✅ Only show header if items exist */}
          {pkg.transportItemCreateDTOS?.length > 0 && (
            <Typography
              variant="subtitle2"
              fontWeight={700}
              color="primary"
              gutterBottom
            >
              {pkg.type || 'Unnamed Package'}
            </Typography>
          )}

          {/* Product list under this package */}
          <Box display="flex" flexWrap="wrap" gap={2}>
            {pkg.transportItemCreateDTOS.map((item, productIndex) => {
              const matchingProduct = allProducts.find(
                (product) => product.id === item.productId
              );

              return (
                <Box
                  key={productIndex}
                  display="flex"
                  alignItems="center"
                  p={1}
                  style={{
                    backgroundColor: '#DDEDFF',
                    borderRadius: '20px',
                    color: '#0E4E97',
                    padding: '8px 16px',
                    fontSize: '13px',
                    fontWeight: '500',
                    cursor: 'pointer',
                  }}
                  onClick={() => handleEditProduct(packageIndex, productIndex)}
                >
                  <Typography variant="body2" style={{ marginRight: '8px' }}>
                    {matchingProduct?.name || 'Unknown Item'}
                  </Typography>
                  <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: '#0E4E97',
                      color: '#F7F7F7',
                      fontSize: '12px',
                      fontWeight: '500',
                      marginRight: '8px',
                    }}
                  >
                    {item.totalItemQty}
                  </Box>
                  <Button
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveProduct(packageIndex, productIndex);
                    }}
                    style={{
                      minWidth: '24px',
                      minHeight: '24px',
                      borderRadius: '50%',
                      backgroundColor: '#0E4E97',
                      color: '#F7F7F7',
                      padding: '0',
                      fontSize: '12px',
                    }}
                  >
                    <CloseIcon fontSize="small" />
                  </Button>
                </Box>
              );
            })}
          </Box>
        </Box>
      ))}
    </>
  );
};

export default AddedProductList;
