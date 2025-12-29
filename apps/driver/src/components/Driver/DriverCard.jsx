import React from 'react';
import {
  Box,
  Typography,
  Chip,
  useMediaQuery,
  useTheme,
  Checkbox,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { ThreeDotMenu } from '@tms/shared';
import { formatDriverForDisplay } from '../../utils/driverUtils';
import { getTenantColors } from '@tms/shared';
import { getLabelFromList } from '../../utils/labelUtils';
import {
  eligibleVehicles,
  healthConditions,
} from '../../constants/driverOptions';

const DriverCard = ({
  driver,
  onDelete,
  onUpdate,
  onView,
  userEmail,
  isChecked,
  onCheckboxToggle,
}) => {
  const { t } = useTranslation('driver');
  const theme = useTheme();
  const themeColors = getTenantColors(userEmail);
  const formattedDriver = formatDriverForDisplay(driver);

  const {
    id,
    active,
    primaryPhoneNumber,
    licenseValidity,
    healthCondition,
    vehicleCategories = [],
    licenseNumber,
    displayName,
  } = formattedDriver;
  const isAssigned =
    formattedDriver && formattedDriver.vehicleDTO != null ? true : false;

  // Media queries using MUI's default breakpoints
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm')); // xs and below
  const isMediumScreen = useMediaQuery(theme.breakpoints.down('md')); // sm and below
  const isLargeScreen = useMediaQuery(theme.breakpoints.down('lg')); // md and below
  // const isExtraLargeScreen = useMediaQuery(theme.breakpoints.down("xl")); // lg and below

  const getWidth = () => {
    if (isSmallScreen) return '100%';
    if (isMediumScreen) return '48.7%';
    if (isLargeScreen) return '31.8%';
    return '23.8%';
  };

  const menuOptions = [
    {
      label: t('actions.view'),
      action: () => onView(driver),
      icon: <VisibilityIcon fontSize="small" />,
    },
    {
      label: t('actions.update'),
      action: () => onUpdate(driver),
      icon: <EditIcon fontSize="small" />,
    },
    {
      label: t('actions.delete'),
      action: () => onDelete(driver.id),
      icon: <DeleteIcon fontSize="small" />,
    },
  ];

  return (
    <Box
      sx={{
        width: getWidth(),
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
      {/* Driver Name and Status */}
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
            {displayName}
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
            {id || 'N/A'}
          </Typography>
        </Box>
        <Box display="flex" alignItems="center" gap={1}>
          <Chip
            label={active ? t('status.active') : t('status.inactive')}
            sx={{
              backgroundColor: active === true ? '#006355' : '#CACACA',
              color: active === true ? '#EBFFF8' : '#F7F7F7',
              fontSize: '12px',
              height: '24px',
              borderRadius: '4px',
              fontWeight: '600',
              textTransform: 'capitalize',
            }}
            disabled={active !== true}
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
              }}
            />
          )}
        </Box>
      </Box>

      {/* Phone Number */}
      <Box>
        <Typography
          variant="body2"
          sx={{
            fontWeight: '400',
            color: '#4A4A4A',
            fontSize: '12px',
          }}
        >
          {t('contact.primaryPhone')}
        </Typography>
        <Typography
          variant="body1"
          sx={{
            fontWeight: '600',
            color: '#1F1E1E',
            fontSize: '12px',
          }}
        >
          {primaryPhoneNumber || 'N/A'}
        </Typography>
      </Box>

      {/* Vehicle Category and Health Status */}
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
            {t('license.vehicleCategories')}
          </Typography>
          <Box display="flex" gap={1} flexWrap="wrap">
            {vehicleCategories && vehicleCategories.length > 0 ? (
              <>
                {vehicleCategories.slice(0, 2).map((cat, idx) => (
                  <Chip
                    key={`${cat}-${idx}`}
                    label={getLabelFromList(eligibleVehicles, cat)}
                    sx={{
                      backgroundColor: '#DDEDFF',
                      color: '#053E7F',
                      fontSize: '12px',
                      height: '24px',
                      borderRadius: '4px',
                      fontWeight: '600',
                      textTransform: 'capitalize',
                    }}
                  />
                ))}
                {vehicleCategories.length > 2 && (
                  <Chip
                    label={`+${vehicleCategories.length - 2}`}
                    sx={{
                      backgroundColor: '#F0F0F0',
                      color: '#4A4A4A',
                      fontSize: '12px',
                      height: '24px',
                      borderRadius: '4px',
                      fontWeight: '600',
                      textTransform: 'capitalize',
                    }}
                  />
                )}
              </>
            ) : (
              <Chip
                label={'N/A'}
                sx={{
                  backgroundColor: '#DDEDFF',
                  color: '#053E7F',
                  fontSize: '12px',
                  height: '24px',
                  borderRadius: '4px',
                }}
              />
            )}
          </Box>
        </Box>
        <Chip
          label={
            getLabelFromList(healthConditions, healthCondition) || t('unknown')
          }
          sx={{
            backgroundColor:
              healthCondition === 'healthy' ? '#CBFFDE' : '#FFD4D1',
            color: healthCondition === 'healthy' ? '#00732A' : '#8B322C',
            fontSize: '12px',
            height: '24px',
            fontWeight: '600',
            textTransform: 'capitalize',
          }}
        />
      </Box>

      {/* License Validity and License Number on same line */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="flex-start"
        gap={2}
      >
        <Box>
          <Typography
            variant="body2"
            sx={{
              fontWeight: '400',
              color: '#4A4A4A',
              fontSize: '12px',
            }}
          >
            {t('license.validity')}
          </Typography>
          <Typography
            variant="body1"
            sx={{
              fontWeight: '600',
              color: '#1F1E1E',
              fontSize: '12px',
            }}
          >
            {licenseValidity
              ? new Date(licenseValidity).toISOString().split('T')[0]
              : 'N/A'}
          </Typography>
        </Box>
        <Box>
          <Typography
            variant="body2"
            sx={{
              fontWeight: '400',
              color: '#4A4A4A',
              fontSize: '12px',
            }}
          >
            {t('license.number')}
          </Typography>
          <Typography
            variant="body1"
            sx={{
              fontWeight: '600',
              color: '#1F1E1E',
              fontSize: '12px',
            }}
          >
            {licenseNumber || 'N/A'}
          </Typography>
        </Box>
      </Box>

      <Box display={'flex'} justifyContent={'space-between'} alignItems={'end'}>
        <Box display={'flex'} flexDirection={'column'}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: '400',
              color: '#4A4A4A',
              fontSize: '12px',
            }}
          >
            {t('assignVehicle')}
          </Typography>
          {/* Assigned Status */}
          <Chip
            label={isAssigned ? 'Assigned' : 'Not Assigned'}
            sx={{
              backgroundColor: isAssigned ? '#CBFFDE' : '#FFD4D1',
              color: isAssigned ? '#00732A' : '#8B322C',
              fontSize: '12px',
              height: '24px',
              fontWeight: '600',
              textTransform: 'capitalize',
            }}
          />
        </Box>

        {/* Three Dots Menu */}
        <ThreeDotMenu options={menuOptions} />
      </Box>
    </Box>
  );
};

export default DriverCard;
