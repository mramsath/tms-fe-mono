import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Box,
  Typography,
  Divider,
  Grid,
  Chip,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import EditIcon from '@mui/icons-material/Edit';
import { getLabelFromList } from '../../utils/labelUtils';
import {
  eligibleVehicles,
  healthConditions,
  drivingLicenseTypes,
  bloodGroups,
  genderList,
} from '../../constants/driverOptions';

const DriverDetailsDialog = ({
  open,
  onClose,
  driver,
  onEdit,
  themeColors,
}) => {
  if (!driver) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          bgcolor: '#f5f7fa',
        }}
      >
        <PersonIcon color="primary" />
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Driver Details
        </Typography>
        <IconButton aria-label="edit" onClick={onEdit} sx={{ mr: 1 }}>
          <EditIcon />
        </IconButton>
        <IconButton aria-label="close" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ bgcolor: '#f9fbfd' }}>
        <Box>
          <Box
            display="flex"
            alignItems="center"
            gap={3}
            p={2}
            mb={3}
            sx={{ bgcolor: '#fff', borderRadius: 2, boxShadow: 1 }}
          >
            <Box>
              <img
                src={driver.imageUrl || '/favicon.png'}
                alt="Driver"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/favicon.png';
                }}
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid #1976d2',
                  backgroundColor: themeColors?.cardBackground || '#fff',
                }}
              />
            </Box>

            <Box>
              <Typography variant="h5" fontWeight={700}>
                {driver.firstName} {driver.lastName}
              </Typography>
              <Box display="flex" gap={1} mt={1}>
                <Chip
                  label={getLabelFromList(genderList, driver.gender) || 'N/A'}
                  color="info"
                />
                <Chip
                  label={
                    getLabelFromList(bloodGroups, driver.bloodGroup) || 'N/A'
                  }
                  color="secondary"
                />
                <Chip
                  label={driver.active ? 'Active' : 'Inactive'}
                  color={driver.active ? 'success' : 'default'}
                />
              </Box>
            </Box>
          </Box>

          <Typography
            variant="subtitle1"
            fontWeight={700}
            sx={{ mb: 1, mt: 1 }}
          >
            Basic Information
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                National ID
              </Typography>
              <Typography variant="body1">
                {driver.nationalId || 'N/A'}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Date of Birth
              </Typography>
              <Typography variant="body1">
                {driver.dateOfBirth
                  ? new Date(driver.dateOfBirth).toLocaleDateString()
                  : 'N/A'}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Hire Date
              </Typography>
              <Typography variant="body1">
                {driver.hireDate
                  ? new Date(driver.hireDate).toLocaleDateString()
                  : 'N/A'}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Health Condition
              </Typography>
              <Chip
                label={
                  getLabelFromList(healthConditions, driver.healthCondition) ||
                  'N/A'
                }
                color="warning"
                variant="outlined"
                sx={{ fontWeight: 600 }}
              />
            </Grid>
          </Grid>

          <Typography
            variant="subtitle1"
            fontWeight={700}
            sx={{ mb: 1, mt: 3 }}
          >
            License Information
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                License Number
              </Typography>
              <Typography variant="body1">
                {driver.licenseNumber || 'N/A'}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                License Validity
              </Typography>
              <Typography variant="body1">
                {driver.licenseValidity
                  ? new Date(driver.licenseValidity).toLocaleDateString()
                  : 'N/A'}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                License Type
              </Typography>
              <Typography variant="body1">
                {getLabelFromList(drivingLicenseTypes, driver.licenseType) ||
                  'N/A'}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Vehicle Categories Eligible
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={1}>
                {driver.vehicleCategories &&
                driver.vehicleCategories.length > 0 ? (
                  driver.vehicleCategories.map((cat) => (
                    <Chip
                      key={cat}
                      label={getLabelFromList(eligibleVehicles, cat)}
                      color="primary"
                      size="small"
                    />
                  ))
                ) : (
                  <Typography variant="body2">N/A</Typography>
                )}
              </Box>
            </Grid>
          </Grid>

          <Typography
            variant="subtitle1"
            fontWeight={700}
            sx={{ mb: 1, mt: 3 }}
          >
            Contact Information
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Primary Phone
              </Typography>
              <Typography variant="body1">
                {driver.primaryPhoneNumber || 'N/A'}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Secondary Phone
              </Typography>
              <Typography variant="body1">
                {driver.secondaryPhoneNumber || 'N/A'}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Email
              </Typography>
              <Typography variant="body1">{driver.email || 'N/A'}</Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Address
              </Typography>
              <Typography variant="body1">{driver.address || 'N/A'}</Typography>
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default DriverDetailsDialog;
