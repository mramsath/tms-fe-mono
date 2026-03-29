import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Typography,
  Grid,
  Divider,
  Chip,
  Stack,
  Box,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import AssignmentIcon from '@mui/icons-material/Assignment';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import PhoneIcon from '@mui/icons-material/Phone';
import ColorLensIcon from '@mui/icons-material/ColorLens';
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import EditIcon from '@mui/icons-material/Edit';
import { useTranslation } from 'react-i18next';
import {
  getBrandLabel,
  getModelLabel,
  getFuelTypeLabel,
  getCargoTypeLabel,
  getVehicleCategoryLabel,
  getDutyLabel,
} from '../../../utils/labelUtils';
import { getServiceStatus } from '../../../utils/vehicleUtils';
import {
  getDutyColors,
  getVehicleCategoryColors,
  getServiceStatusColors,
  VEHICLE_COLORS,
} from '../../../constants/vehicleColors';

const VehicleDetailsDialog = ({ open, onClose, vehicle, onEdit }) => {
  const { t } = useTranslation('vehicle');

  if (!vehicle) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          bgcolor: VEHICLE_COLORS.DIALOG.TITLE_BG,
        }}
      >
        <DirectionsCarIcon color="primary" />
        <Typography sx={{ flexGrow: 1, fontWeight: 600, fontSize: '1.25rem' }}>
          Vehicle Details
        </Typography>
        {/* Edit Icon */}
        <IconButton aria-label="edit" onClick={onEdit} sx={{ mr: 1 }}>
          <EditIcon />
        </IconButton>
        <IconButton aria-label="close" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent
        dividers
        sx={{ bgcolor: VEHICLE_COLORS.DIALOG.CONTENT_BG }}
      >
        <Box>
          {/* Basic Info */}
          <Typography
            variant="subtitle1"
            fontWeight={700}
            sx={{ mb: 1, mt: 1 }}
          >
            Basic Information
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Name
              </Typography>
              <Typography variant="h6" fontWeight={700}>
                {vehicle.name}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Registration Plate
              </Typography>
              <Chip
                label={vehicle.registrationPlate || 'N/A'}
                color="primary"
                variant="filled"
                sx={{ fontWeight: 600, fontSize: 16 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Model
              </Typography>
              <Typography variant="body1" fontWeight={600}>
                {getModelLabel(vehicle.model) || 'N/A'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Brand
              </Typography>
              <Typography variant="body1" fontWeight={600}>
                {getBrandLabel(vehicle.brand) || 'N/A'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                {t('assignedDriver')}
              </Typography>
              <Typography variant="body1" fontWeight={600}>
                {vehicle.driver?.firstName || t('notAssignedYet')}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                {t('capacity')}
              </Typography>
              <Typography variant="body1" fontWeight={600}>
                {vehicle.capacity || 'N/A'}
              </Typography>
            </Grid>
          </Grid>

          {/* Technical Info */}
          <Typography
            variant="subtitle1"
            fontWeight={700}
            sx={{ mb: 1, mt: 3 }}
          >
            Technical Details
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Duty
              </Typography>
              <Chip
                label={getDutyLabel(vehicle.duty)}
                sx={{
                  ...getDutyColors(vehicle.duty),
                  fontWeight: 600,
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Vehicle Type
              </Typography>
              <Chip
                label={getVehicleCategoryLabel(vehicle.vehicleCategory)}
                sx={{
                  ...getVehicleCategoryColors(vehicle.vehicleCategory),
                  fontWeight: 600,
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Chassis Number
              </Typography>
              <Stack direction="row" alignItems="center" spacing={1}>
                <InfoOutlinedIcon fontSize="small" color="action" />
                <Typography variant="body1">
                  {vehicle.chassisNumber || 'N/A'}
                </Typography>
              </Stack>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Model Year
              </Typography>
              <Stack direction="row" alignItems="center" spacing={1}>
                <CalendarMonthIcon fontSize="small" color="action" />
                <Typography variant="body1">
                  {vehicle.modelYear || vehicle.yearOfManufactor || 'N/A'}
                </Typography>
              </Stack>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Service Date
              </Typography>
              <Stack direction="row" alignItems="center" spacing={1}>
                <CalendarMonthIcon fontSize="small" color="action" />
                <Typography variant="body1">
                  {vehicle.serviceDate
                    ? new Date(vehicle.serviceDate).toLocaleDateString()
                    : 'N/A'}
                </Typography>
              </Stack>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Status
              </Typography>
              <Chip
                label={getServiceStatus(vehicle.serviceDate)}
                sx={{
                  ...getServiceStatusColors(
                    getServiceStatus(vehicle.serviceDate)
                  ),
                  fontWeight: 600,
                }}
              />
            </Grid>
          </Grid>

          {/* Additional Info */}
          <Typography
            variant="subtitle1"
            fontWeight={700}
            sx={{ mb: 1, mt: 3 }}
          >
            Additional Information
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Phone Number
              </Typography>
              <Stack direction="row" alignItems="center" spacing={1}>
                <PhoneIcon fontSize="small" color="action" />
                <Typography variant="body1">
                  {vehicle.phoneNumber || 'N/A'}
                </Typography>
              </Stack>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Color
              </Typography>
              <Stack direction="row" alignItems="center" spacing={1}>
                <ColorLensIcon fontSize="small" color="action" />
                <Typography variant="body1">
                  {vehicle.color || 'N/A'}
                </Typography>
              </Stack>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Fuel Type
              </Typography>
              <Stack direction="row" alignItems="center" spacing={1}>
                <ElectricBoltIcon fontSize="small" color="action" />
                <Typography variant="body1">
                  {getFuelTypeLabel(vehicle.fuelType) || 'N/A'}
                </Typography>
              </Stack>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Cargo Type
              </Typography>
              <Stack direction="row" alignItems="center" spacing={1}>
                <LocalShippingIcon fontSize="small" color="action" />
                <Typography variant="body1">
                  {getCargoTypeLabel(vehicle.cargoType) || 'N/A'}
                </Typography>
              </Stack>
            </Grid>
          </Grid>

          {/* System Info */}
          <Typography
            variant="subtitle1"
            fontWeight={700}
            sx={{ mb: 1, mt: 3 }}
          >
            System Information
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2">
                <AssignmentIcon
                  fontSize="small"
                  sx={{ mr: 1, verticalAlign: 'middle' }}
                />
                <b>ID:</b> {vehicle.id}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2">
                Synced with Wialon:{' '}
                <b>{vehicle.syncedWithWialon ? 'Yes' : 'No'}</b>
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2">
                Last Wialon Sync:{' '}
                <b>
                  {vehicle.lastWialonSync
                    ? new Date(vehicle.lastWialonSync).toLocaleString()
                    : 'N/A'}
                </b>
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2">
                Created At:{' '}
                <b>
                  {vehicle.createdAt
                    ? new Date(vehicle.createdAt).toLocaleString()
                    : 'N/A'}
                </b>
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2">
                Updated At:{' '}
                <b>
                  {vehicle.updatedAt
                    ? new Date(vehicle.updatedAt).toLocaleString()
                    : 'N/A'}
                </b>
              </Typography>
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default VehicleDetailsDialog;
