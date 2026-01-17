import React, { useState, useEffect } from 'react';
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import RouteIcon from '@mui/icons-material/Route';
import EditIcon from '@mui/icons-material/Edit';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { getRoute } from '../../../services/CaravanFreshType/RouteService';

const RouteDetailsDialog = ({
  open,
  onClose,
  route,
  onEdit,
  themeColors,
}) => {
  const [routeDetails, setRouteDetails] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchRouteDetails = async () => {
      if (open && route?.id) {
        setLoading(true);
        try {
          const details = await getRoute(route.id);
          setRouteDetails(details);
        } catch (error) {
          console.error('Error fetching route details:', error);
          // If API fails, use the route data passed as prop
          setRouteDetails(route);
        } finally {
          setLoading(false);
        }
      } else if (route) {
        // Use route data directly if no ID or API call not needed
        setRouteDetails(route);
      }
    };

    fetchRouteDetails();
  }, [open, route]);

  if (!route) return null;

  const formatDate = (date) => {
    if (!date) return 'N/A';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Get associated branches from various possible field names
  const getAssociatedBranches = () => {
    if (!routeDetails) return [];
    
    return (
      routeDetails.defaultBranchLocationDTOS ||
      routeDetails.branches ||
      routeDetails.branchLocations ||
      routeDetails.defaultBranches ||
      routeDetails.branchLocationDTOList ||
      routeDetails.branchLocationDTOS ||
      []
    );
  };

  const associatedBranches = getAssociatedBranches();
  const routeName = routeDetails?.routeName || routeDetails?.name || route.routeName || route.name || 'N/A';
  const routeId = routeDetails?.id || route.id;
  const isActive = routeDetails?.active !== undefined ? routeDetails.active : route.active;
  const description = routeDetails?.description || route.description || 'No description available';
  const createdAt = routeDetails?.createdAt || route.createdAt;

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
        <RouteIcon color="primary" />
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Route Details
        </Typography>
        {onEdit && (
          <IconButton aria-label="edit" onClick={() => onEdit(route)} sx={{ mr: 1 }}>
            <EditIcon />
          </IconButton>
        )}
        <IconButton aria-label="close" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ bgcolor: '#f9fbfd' }}>
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
            <CircularProgress />
          </Box>
        ) : (
          <Box>
            {/* Route Header */}
            <Box
              display="flex"
              alignItems="center"
              gap={3}
              p={2}
              mb={3}
              sx={{ bgcolor: '#fff', borderRadius: 2, boxShadow: 1 }}
            >
              <Box>
                <RouteIcon
                  sx={{
                    fontSize: 80,
                    color: '#276CB9',
                    backgroundColor: themeColors?.cardBackground || '#fff',
                  }}
                />
              </Box>

              <Box flex={1}>
                <Typography variant="h5" fontWeight={700}>
                  {routeName}
                </Typography>
                <Box display="flex" gap={1} mt={1} flexWrap="wrap">
                  <Chip
                    label={`RT-${routeId}`}
                    sx={{
                      backgroundColor: '#E5E7EB',
                      color: '#1F1E1E',
                      fontWeight: 600,
                    }}
                  />
                  <Chip
                    label={isActive ? 'Active' : 'Inactive'}
                    color={isActive ? 'success' : 'default'}
                    sx={{ fontWeight: 600 }}
                  />
                </Box>
              </Box>
            </Box>

            {/* Route Information */}
            <Typography
              variant="subtitle1"
              fontWeight={700}
              sx={{ mb: 1, mt: 1 }}
            >
              Route Information
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Route ID
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {routeId || 'N/A'}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Status
                </Typography>
                <Chip
                  label={isActive ? 'Active' : 'Inactive'}
                  color={isActive ? 'success' : 'default'}
                  variant="outlined"
                  sx={{ fontWeight: 600 }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Created Date
                </Typography>
                <Typography variant="body1">
                  {formatDate(createdAt)}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Associated Branches
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {associatedBranches.length} branch(es)
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">
                  Description
                </Typography>
                <Typography variant="body1" sx={{ mt: 0.5 }}>
                  {description}
                </Typography>
              </Grid>
            </Grid>

            {/* Associated Branches Section */}
            <Typography
              variant="subtitle1"
              fontWeight={700}
              sx={{ mb: 1, mt: 3 }}
            >
              <LocationOnIcon sx={{ verticalAlign: 'middle', mr: 0.5 }} />
              Associated Branches ({associatedBranches.length})
            </Typography>
            <Divider sx={{ mb: 2 }} />

            {associatedBranches.length > 0 ? (
              <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
                <Table>
                  <TableHead sx={{ bgcolor: '#f5f7fa' }}>
                    <TableRow>
                      <TableCell>
                        <strong>Branch ID</strong>
                      </TableCell>
                      <TableCell>
                        <strong>Branch Name</strong>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {associatedBranches.map((branch, index) => (
                      <TableRow key={branch.id || branch.branchId || index}>
                        <TableCell>
                          {branch.id || branch.branchId || 'N/A'}
                        </TableCell>
                        <TableCell>
                          {branch.name || branch.branchName || 'N/A'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Box
                sx={{
                  p: 3,
                  textAlign: 'center',
                  bgcolor: '#f5f7fa',
                  borderRadius: 2,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  No branches associated with this route
                </Typography>
              </Box>
            )}
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default RouteDetailsDialog;

