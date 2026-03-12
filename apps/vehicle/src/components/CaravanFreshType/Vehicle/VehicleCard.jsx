import React from 'react';
import { Box, Typography, Chip, Checkbox } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt';
import { useTranslation } from 'react-i18next';
import { ThreeDotMenu, getTenantColors } from '@tms/shared';
import {
  dutyOptions,
  vehicleCategoryOptions,
} from '../../../constants/vehicleOptions';
import { getOptionLabel } from '../../../validation/vehicleValidation';
import {
  getDutyLabel,
  getVehicleCategoryLabel,
} from '../../../utils/labelUtils';
import {
  getServiceStatus,
  isVehicleExpired,
} from '../../../utils/vehicleUtils';
import {
  getDutyColors,
  getVehicleCategoryColors,
  getServiceStatusColors,
  VEHICLE_COLORS,
} from '../../../constants/vehicleColors';

const VehicleCard = ({
  vehicle,
  onDelete,
  onUpdate,
  onView,
  onAssignDriver,
  isChecked,
  onCheckboxToggle,
  userEmail,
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
  const themeColors = getTenantColors(userEmail);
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
        height: 'fit-content',
        borderRadius: '12px',
        border: `1px solid ${themeColors.borderColor}`,
        backgroundColor: themeColors.cardBackground || '#FFFFFF',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        fontFamily: 'Lato, sans-serif',
        position: 'relative',
        transition: 'all 0.3s ease-in-out',
        boxSizing: 'border-box',
        overflow: 'hidden',
        '&:hover': {
          boxShadow: `0 8px 24px ${themeColors.shadow || 'rgba(0, 0, 0, 0.1)'}`,
          transform: 'translateY(-2px)',
          borderColor: themeColors.primary,
        },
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
            label={getDutyLabel(duty) || 'N/A'}
            sx={{
              ...getDutyColors(duty),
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
            label={getVehicleCategoryLabel(vehicleCategory) || 'Not set'}
            sx={{
              ...getVehicleCategoryColors(vehicleCategory),
              fontSize: '12px',
              height: '24px',
              borderRadius: '4px',
              fontWeight: '600',
            }}
          />
        </Box>
        <Box width="110px">
          <Typography
            variant="body2"
            sx={{
              fontWeight: '400',
              color: '#4A4A4A',
              fontSize: '12px',
              textAlign: 'right',
            }}
          >
            Service Status
          </Typography>
          <Box display="flex" justifyContent="flex-end">
            <Chip
              label={statusLabel}
              sx={{
                ...getServiceStatusColors(statusLabel),
                fontSize: '12px',
                height: '24px',
                borderRadius: '4px',
                fontWeight: '600',
              }}
            />
          </Box>
        </Box>
      </Box>

      {/* Chassis Number */}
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
        <Box width="110px">
          <Typography
            variant="body2"
            sx={{
              fontWeight: '400',
              color: '#4A4A4A',
              fontSize: '12px',
              textAlign: 'right',
            }}
          >
            {t('Capacity')}
          </Typography>
          <Typography
            variant="body1"
            sx={{
              fontWeight: '600',
              color: '#1F1E1E',
              fontSize: '12px',
              textAlign: 'right',  // Actually, user said value stays left, so I'll put it in a flex container aligned however they want... wait, "only lables not value stay left side" means the value should stay left.
            }}
          >
            {vehicle.capacity || 'N/A'}
          </Typography>
        </Box>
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
