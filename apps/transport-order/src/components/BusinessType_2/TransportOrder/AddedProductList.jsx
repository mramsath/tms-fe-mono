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

  const handleEditProduct = (index) => {
    setEditingProductIndex(index);
  };

  const handleRemoveProduct = (index) => {
    const updatedList = formik.values.transportItemCreateDTOList.filter(
      (_, i) => i !== index
    );
    formik.setFieldValue('transportItemCreateDTOList', updatedList);
    if (editingProductIndex === index) {
      setEditingProductIndex(null);
    }
  };

  return (
    <>
      <Box display={'flex'} gap={2} mb={2} mt={2}>
        <Typography
          width={'100%'}
          variant="subtitle1"
          gutterBottom
          fontWeight={600}
        >
          {t('orders.productList')}
        </Typography>
      </Box>
      {formik.errors.transportItemCreateDTOList &&
        formik.touched.transportItemCreateDTOList && (
          <Typography color="error" variant="body2" gutterBottom>
            {formik.errors.transportItemCreateDTOList}
          </Typography>
        )}

      <Box display="flex" flexWrap="wrap" gap={2} mb={2}>
        {formik.values.transportItemCreateDTOList.map((item, index) => {
          // const matchingCategory = products.find((product) =>
          //   product.products.some((product) => product.id === item.productId)
          // );
          console.log({ item, allProducts });

          const matchingProduct = allProducts.find(
            (product) => product.id === item.productId
          );
          console.log({ matchingProduct });
          <Typography variant="body2" style={{ marginRight: '8px' }}>
            t-- {JSON.stringify(matchingProduct)}
          </Typography>;
          return (
            <Box
              key={index}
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
              onClick={() => handleEditProduct(index)}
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
                {item.quantity}
              </Box>
              <Button
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveProduct(index);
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
    </>
  );
};

export default AddedProductList;
