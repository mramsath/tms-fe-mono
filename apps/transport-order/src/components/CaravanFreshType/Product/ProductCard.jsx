import React from 'react';
import { Box, Typography, useMediaQuery, Checkbox } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useTranslation } from 'react-i18next';
import { ThreeDotMenu } from '@tms/shared';

const ProductCard = ({ product, onDelete, onUpdate, isChecked, onCheckboxToggle }) => {
    const { id, name, itemCode, categoryId, categoryName, createdAt } = product;

    const { t } = useTranslation('transportOrder');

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

    const menuOptions = [
        { label: t('products.update'), action: () => onUpdate(product), icon: <EditIcon fontSize="small" /> }, // Pass the entire product object
        { label: t('products.delete'), action: () => onDelete(id), icon: <DeleteIcon fontSize="small" /> },
    ];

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
            {onCheckboxToggle && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        zIndex: 2,
                    }}
                >
                    <Checkbox
                        checked={isChecked || false}
                        onChange={() => onCheckboxToggle(id)}
                        onClick={(e) => e.stopPropagation()}
                        sx={{
                            color: 'rgba(0, 119, 25, 1)',
                            '&.Mui-checked': {
                                color: 'rgba(0, 119, 25, 1)',
                            },
                            padding: 0,
                            margin: 0,
                        }}
                    />
                </Box>
            )}

            {/* ID */}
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
                    {t('products.productId')}
                </Typography>
                <Typography
                    variant="body1"
                    sx={{
                        fontWeight: '600',
                        color: '#276CB9',
                        fontSize: '12px',
                    }}
                >
                    {id}
                </Typography>
            </Box>

            {/* Product Name */}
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
                    {t('products.name')}
                </Typography>
                <Typography
                    variant="body1"
                    sx={{
                        fontWeight: '600',
                        color: '#1F1E1E',
                        fontSize: '12px',
                    }}
                >
                    {name}
                </Typography>
            </Box>

            {/* Item Code */}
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
                    {t('products.itemCode')}
                </Typography>
                <Typography
                    variant="body1"
                    sx={{
                        fontWeight: '600',
                        color: '#1F1E1E',
                        fontSize: '12px',
                    }}
                >
                    {itemCode}
                </Typography>
            </Box>

            {/* Category */}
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
                    {t('products.category')}
                </Typography>
                <Typography
                    variant="body1"
                    sx={{
                        fontWeight: '600',
                        color: '#1F1E1E',
                        fontSize: '12px',
                    }}
                >
                    {categoryName || categoryId || '-'}
                </Typography>
            </Box>

            <Box display={'flex'} justifyContent={'space-between'} alignItems={'end'}>
                {/* Created At */}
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
                        {t('products.createdAt')}
                    </Typography>
                    <Typography
                        variant="body1"
                        sx={{
                            fontWeight: '600',
                            color: '#1F1E1E',
                            fontSize: '12px',
                        }}
                    >
                        {createdAt ? new Date(createdAt).toLocaleString() : '-'}
                    </Typography>
                </Box>

                {/* Three Dots Menu */}
                <ThreeDotMenu options={menuOptions} />
            </Box>
        </Box>
    );
};

export default ProductCard;