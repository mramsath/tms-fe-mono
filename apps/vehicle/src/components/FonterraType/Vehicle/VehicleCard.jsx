import React from 'react';
import { Box, Typography, Chip } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ThreeDotMenu } from '@tms/shared';
import {
  dutyOptions,
  vehicleCategoryOptions,
  modelOptions,
} from '../../../constants/vehicleOptions'; // Import duty options from a separate file
import { getOptionLabel } from '../../../validation/vehicleValidation';



const VehicleCard = ({ vehicle, onDelete, onUpdate, onView }) => {
  const {
    id,
    registrationPlate = 'N/A',
    model = 'N/A',
    duty = 'N/A',
    vehicleCategory = 'N/A',
    chassisNumber = 'N/A',
    modelYear = 'N/A',
    yearOfManufactor,
    serviceDate,
    status = 'N/A',
  } = vehicle;

  const { t } = useTranslation('vehicle');

  const menuOptions = [
    { label: t('view'), action: () => onView(vehicle) },
    { label: t('update'), action: () => onUpdate(vehicle) },
    { label: t('delete'), action: () => onDelete(id) },
  ];

  const getServiceStatus = (serviceDate) => {
    if (!serviceDate) return 'N/A';
    const now = new Date();
    const date = new Date(serviceDate);

    // Remove time part for accurate day difference
    now.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);

    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'Expired';
    if (diffDays <= 7) return 'Need service';
    if (diffDays <= 30) return 'Service is near';
    return 'Active';
  };

  const statusLabel = getServiceStatus(serviceDate);

  return (
    <Box
      sx={{
        // width: isClicked ? '48%' : '23%',
        width: { xs: '100%', sm: '48%', md: '31.8%', lg: '23.8%' },
        height: '265px', // Increased height to accommodate driver information
        borderRadius: '8px',
        backgroundColor: '#FFFFFF',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        cursor: status == 'expired' ? 'none' : 'pointer',
        position: 'relative',
      }}
      // onClick={onClick}
    >
      {/* Overlay for expired status */}
      {status == ('expired' || 'Expired') && (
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
            {getOptionLabel(modelOptions, model) || 'N/A'}
          </Typography>
          <Typography
            variant="body1"
            sx={{
              fontWeight: '500',
              color: '#276CB9',
              fontSize: '12px',
            }}
          >
            {modelYear || yearOfManufactor || 'N/A'}
          </Typography>
        </Box>
        <Chip
          label={getOptionLabel(dutyOptions, duty) || 'N/A'}
          sx={{
            backgroundColor:
              duty === 'light_duty' || duty === 'LIGHT_DUTY'
                ? '#4A4A4A'
                : duty === 'medium_duty' || duty === 'MEDIUM_DUTY'
                ? '#F39426'
                : '#8B322C',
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
            label={getOptionLabel(vehicleCategoryOptions, vehicleCategory) || 'Not set'}
            sx={{
              backgroundColor: vehicleCategory ? '#DDEDFF' : '#F5F5F5',
              color: vehicleCategory ? '#053E7F' : '#666666',
              fontSize: '12px',
              height: '24px',
              borderRadius: '4px',
            }}
          />
        </Box>
        <Chip
          label={statusLabel}
          sx={{
            backgroundColor:
              statusLabel === 'Active'
                ? '#006355'
                : statusLabel === 'Need service'
                ? '#FFD041'
                : statusLabel === 'Service is near'
                ? '#DDEDFF'
                : statusLabel === 'Expired'
                ? '#8B322C'
                : statusLabel === 'Not set'
                ? '#F5F5F5'
                : '#DDEDFF',
            color:
              statusLabel === 'Active'
                ? '#F7F7F7'
                : statusLabel === 'Need service'
                ? '#573300'
                : statusLabel === 'Service is near'
                ? '#053E7F'
                : statusLabel === 'Expired'
                ? '#F7F7F7'
                : statusLabel === 'Not set'
                ? '#666666'
                : '#053E7F',
            fontSize: '12px',
            height: '24px',
            borderRadius: '4px',
            position: 'absolute',
            zIndex: 2,
            top: '112px',
            right: '20px',
          }}
        />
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

      {/* Driver Information */}
      <Box>
        <Typography
          variant="body2"
          sx={{
            fontWeight: '400',
            color: '#4A4A4A',
            fontSize: '12px',
          }}
        >
          {t('assignedDriver')}
        </Typography>
        <Typography
          variant="body1"
          sx={{
            fontWeight: '500',
            color: '#1F1E1E',
            fontSize: '12px',
          }}
        >
          {vehicle.driver?.firstName || t('notAssignedYet')}
        </Typography>
      </Box>
    </Box>
  );
};

export default VehicleCard;
