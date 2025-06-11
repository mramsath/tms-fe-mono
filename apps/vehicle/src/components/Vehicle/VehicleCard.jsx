import React from 'react';
import { Box, Typography, Chip } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ThreeDotMenu } from '@tms/shared';

const VehicleCard = ({ vehicle, onDelete, onUpdate }) => {
    const {
        id,
        registrationPlate = 'N/A',
        model = 'N/A',
        duty = 'N/A',
        vehicleCategory = 'N/A',
        chassisNumber = 'N/A',
        modelYear = 'N/A',
        status = 'N/A',
    } = vehicle;

    const { t } = useTranslation('vehicle');

    const menuOptions = [
        { label: t('update'), action: () => onUpdate(vehicle) }, // Pass the entire vehicle object
        { label: t('delete'), action: () => onDelete(id) },
    ];

    return (
        <Box
            sx={{
                // width: isClicked ? '48%' : '23%',
                width: { xs: '100%', sm: '48%', md: '31.8%', lg: '23.8%' },
                height:'230px',
                borderRadius: '8px',
                backgroundColor: '#FFFFFF',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                cursor: status=='expired'?'none':'pointer',
                position: 'relative',
            }}
        // onClick={onClick}
        >
            {/* Overlay for expired status */}
            {status==('expired'||'Expired') && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        backgroundColor: '#1F1E1E80', // 50% opacity black
                        borderRadius: '8px',
                        zIndex: 1, // Ensure it overlays the content
                    }}
                />
            )}
            <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                    <Typography
                        variant="body1"
                        sx={{
                            fontWeight: '500',
                            color: '#1F1E1E',
                            fontSize: '14px',
                        }}
                    >
                        {model || 'N/A'}
                    </Typography>
                    <Typography
                        variant="body1"
                        sx={{
                            fontWeight: '500',
                            color: '#276CB9',
                            fontSize: '12px',
                        }}
                    >
                        {modelYear || 'N/A'}
                    </Typography>
                </Box>
                <Chip
                    label={duty || 'N/A'}
                    sx={{
                        backgroundColor: duty === 'light duty' ? '#4A4A4A' : duty === 'medium duty' ? '#F39426' : '#8B322C',
                        color: '#EBFFF8',
                        fontSize: '12px',
                        height: '24px',
                        borderRadius: '4px',
                    }}
                />
            </Box>

            {/* Plate Number */}
            <Box>
                <Typography
                    variant="body2"
                    sx={{
                        fontWeight: '400',
                        color: '#4A4A4A',
                        fontSize: '12px',
                    }}
                >
                    {t('vehicleNumber')}
                </Typography>
                <Typography
                    variant="body1"
                    sx={{
                        fontWeight: '500',
                        color: '#1F1E1E',
                        fontSize: '12px',
                    }}
                >
                    {registrationPlate || 'N/A'}
                </Typography>
            </Box>

            <Box display="flex" justifyContent="space-between" alignItems="center">
                {/* Vehicle Category */}
                <Box>
                    <Typography
                        variant="body2"
                        sx={{
                            fontWeight: '400',
                            color: '#4A4A4A',
                            fontSize: '12px',
                        }}
                    >
                        {t('vehicleCategory')}
                    </Typography>
                    <Chip
                        label={vehicleCategory}
                        sx={{
                            backgroundColor: '#DDEDFF',
                            color: '#053E7F',
                            fontSize: '12px',
                            height: '24px',
                            borderRadius: '4px',
                        }}
                    />
                </Box>
                {status==('expired'||'Expired')?<Chip
                    label={status || 'N/A'}
                    sx={{
                        backgroundColor: status === 'need service' ? '#FFD041' : status === 'service is near' ? '#DDEDFF' : '#8B322C',
                        color: status === 'Active' ? '#EBFFF8' : '#F7F7F7',
                        fontSize: '12px',
                        height: '24px',
                        borderRadius: '4px',
                        position: 'absolute',
                        zIndex: 2,
                        top: '112px',
                        right: '20px',
                    }}
                />:
                <Chip
                    label={status || 'N/A'}
                    sx={{
                        backgroundColor: status === 'Active' ? '#DDEDFF' : status === 'Inactive' ? '#8B322C' : '#FFD041',
                        color: '#573300',
                        fontSize: '12px',
                        height: '24px',
                        borderRadius: '4px',
                    }}
                />}
            </Box>

            <Box display={'flex'} justifyContent={'space-between'} alignItems={'end'}>
                {/* Chassis Number */}
                <Box>
                    <Typography
                        variant="body2"
                        sx={{
                            fontWeight: '400',
                            color: '#4A4A4A',
                            fontSize: '12px',
                        }}
                    >
                        {t('chassisNumber')}
                    </Typography>
                    <Typography
                        variant="body1"
                        sx={{
                            fontWeight: '500',
                            color: '#1F1E1E',
                            fontSize: '12px',
                        }}
                    >
                        {chassisNumber || 'N/A'}
                    </Typography>
                </Box>

                {/* Three Dots Menu */}
                <ThreeDotMenu options={menuOptions} />
            </Box>
        </Box>
    );
};

export default VehicleCard;