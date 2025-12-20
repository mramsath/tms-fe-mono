import React from 'react';
import { Box, Typography, Chip, Checkbox } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt';
import { useTranslation } from 'react-i18next';
import { ThreeDotMenu } from '@tms/shared';
import {
  dutyOptions,
  vehicleCategoryOptions,
} from '../../../constants/vehicleOptions';
import { getOptionLabel } from '../../../validation/vehicleValidation';
import {
  getServiceStatus,
  isVehicleExpired,
} from '../../../utils/vehicleUtils';

const VehicleCard = ({
  vehicle,
  onDelete,
  onUpdate,
  onView,
  onAssignDriver,
  isChecked,
  onCheckboxToggle,
}) => {
  const {
    id,
    registrationPlate = 'N/A',
    duty = 'N/A',
    vehicleCategory = 'N/A',
    chassisNumber = 'N/A',
    modelYear = 'N/A',
    yearOfManufactor,
    serviceDate,
    status = 'N/A',
    name = 'N/A',
  } = vehicle;

  const { t } = useTranslation('vehicle');

  const menuOptions = [
    {
      label: t('view'),
      action: () => onView(vehicle),
      icon: <VisibilityIcon fontSize="small" />,
    },
    {
      label: t('update'),
      action: () => onUpdate(vehicle),
      icon: <EditIcon fontSize="small" />,
    },
    {
      label: t('assignDriver'),
      action: () => onAssignDriver(vehicle),
      icon: <PersonAddAltIcon fontSize="small" />,
    },
    {
      label: t('delete'),
      action: () => onDelete(id),
      icon: <DeleteIcon fontSize="small" />,
    },
  ];

  const statusLabel = getServiceStatus(serviceDate);
  const isExpired = isVehicleExpired(status);

  return (
    <Box
      sx={{
        width: { xs: '100%', sm: '48%', md: '31.8%', lg: '23.8%' },
        // height: '240px', // Increased height to accommodate driver information
        borderRadius: '8px',
        backgroundColor: '#FFFFFF',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        cursor: isExpired ? 'none' : 'pointer',
        position: 'relative',
      }}
    >
      {/* Overlay for expired status */}
      {isExpired && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: '#1F1E1E80',
            borderRadius: '8px',
            zIndex: 1,
          }}
        />
      )}

      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="flex-start"
      >
        <Box>
          <Typography
            variant="body1"
            sx={{
              fontWeight: '600',
              color: '#1F1E1E',
              fontSize: '14px',
              lineHeight: 1.2,
            }}
          >
            {name || 'N/A'}
          </Typography>
          <Typography
            variant="body1"
            sx={{
              fontWeight: '600',
              color: '#276CB9',
              fontSize: '12px',
              lineHeight: 1.2,
            }}
          >
            {modelYear || yearOfManufactor || 'N/A'}
          </Typography>
        </Box>
        <Box display="flex" alignItems="center" gap={1}>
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
            fontWeight: '600',
          }}
        />
          {onCheckboxToggle && (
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
              marginTop: '-2px',
            }}
          />
        )}
        </Box>
      
      </Box>

      {/* Plate Number */}
      <Box display="flex" justifyContent="space-between" alignItems="center">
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
              fontWeight: '600',
              color: '#1F1E1E',
              fontSize: '12px',
            }}
          >
            {registrationPlate || 'N/A'}
          </Typography>
        </Box>
      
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
            label={
              getOptionLabel(vehicleCategoryOptions, vehicleCategory) ||
              'Not set'
            }
            sx={{
              backgroundColor: vehicleCategory ? '#DDEDFF' : '#F5F5F5',
              color: vehicleCategory ? '#053E7F' : '#666666',
              fontSize: '12px',
              height: '24px',
              borderRadius: '4px',
              fontWeight: '600',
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
            fontWeight: '600',
          }}
        />
      </Box>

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
            fontWeight: '600',
            color: '#1F1E1E',
            fontSize: '12px',
          }}
        >
          {chassisNumber || 'N/A'}
        </Typography>
      </Box>

      <Box display={'flex'} justifyContent={'space-between'} alignItems={'end'}>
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
              fontWeight: '600',
              color: '#1F1E1E',
              fontSize: '12px',
            }}
          >
            {vehicle.driverDTO?.firstName || t('notAssignedYet')}
          </Typography>
        </Box>
        {/* Three Dots Menu */}
        <ThreeDotMenu options={menuOptions} />
      </Box>
    </Box>
  );
};

export default VehicleCard;
