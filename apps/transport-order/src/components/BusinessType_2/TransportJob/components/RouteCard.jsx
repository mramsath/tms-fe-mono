// src/components/RouteCard.jsx
import { useDroppable } from '@dnd-kit/core';
import {
  Paper,
  Typography,
  Box,
  Divider,
  LinearProgress,
  IconButton,
  Button,
} from '@mui/material';
import { Close, Info, LocationOn, MoreHoriz, Save } from '@mui/icons-material';
import BranchItem from './BranchItem';
import { useTranslation } from 'react-i18next';

export default function RouteCard({
  route,
  onRemoveBranch,
  onSaveRoute,
  onShowInfo,
  onShowLocation,
  onShowMore,
}) {
  const { t } = useTranslation('transportOrder');
  const { setNodeRef, isOver } = useDroppable({ id: route.id });

  // Safety check for vehicle
  if (!route.vehicle) {
    return (
      <Paper sx={{ p: 2, minHeight: 200 }}>
        <Typography variant="h6">
          {t('jobPlanner.noVehicleAssigned')}
        </Typography>
        <Typography variant="body2" color="error">
          {t('jobPlanner.noVehicleAssignedDesc')}
        </Typography>
      </Paper>
    );
  }

  const totalItems = route.branches.reduce(
    (sum, branch) => sum + branch.itemCount,
    0
  );
  const capacity = route.vehicle.capacity;
  const filledPercentage = (totalItems / capacity) * 100;
  const availableSpace = capacity - totalItems;

  const getCapacityColor = () => {
    if (filledPercentage >= 95) return 'error';
    if (filledPercentage >= 70) return 'warning';
    return 'success';
  };

  return (
    <Paper
      ref={setNodeRef}
      elevation={isOver ? 8 : 3}
      sx={{
        border: 2,
        borderColor: isOver ? 'primary.main' : 'grey.300',
        bgcolor: isOver ? 'primary.light' : 'background.paper',
        p: 1.5,
        width: 350,
        height: 420,
        borderRadius: 4,
        position: 'relative',
        transition: 'all 0.2s ease',
        display: 'flex',
        flexDirection: 'column',
        // Prevent text selection
        userSelect: 'none',
        WebkitUserSelect: 'none',
        MozUserSelect: 'none',
        msUserSelect: 'none',
      }}
    >
      {/* Branches Section - Moved to Top */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          mb: 2,
        }}
      >
        <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
          {t('jobPlanner.branches')} ({route.branches.length}):
        </Typography>
        {route.branches.length === 0 ? (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ fontStyle: 'italic' }}
          >
            {t('jobPlanner.dropBranchesHere')}
          </Typography>
        ) : (
          <Box
            sx={{
              flex: 1,
              overflow: 'hidden',
              maxHeight: route.branches.length > 4 ? 'auto' : 'auto',
            }}
          >
            <Box
              sx={{
                overflowY: route.branches.length > 3 ? 'auto' : 'visible',
                maxHeight: '100%',
                '&::-webkit-scrollbar': {
                  width: '6px',
                },
                '&::-webkit-scrollbar-track': {
                  background: '#f1f1f1',
                  borderRadius: '3px',
                },
                '&::-webkit-scrollbar-thumb': {
                  background: '#c1c1c1',
                  borderRadius: '3px',
                },
                '&::-webkit-scrollbar-thumb:hover': {
                  background: '#a8a8a8',
                },
              }}
            >
              {route.branches.map((branch, index) => (
                <Box
                  key={branch.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    position: 'relative',
                  }}
                >
                  {/* Sequence Number */}
                  <Typography
                    sx={{
                      minWidth: 20,
                      height: 20,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.7rem',
                      fontWeight: 'bold',
                      flexShrink: 0,
                      color: '#4A4A4A',
                    }}
                  >
                    {index + 1}
                  </Typography>
                  <Box sx={{ flex: 1 }}>
                    <BranchItem branch={branch} />
                  </Box>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => onRemoveBranch(route.id, branch.id)}
                    sx={{
                      position: 'absolute',
                      right: 50,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      bgcolor: 'background.paper',
                      boxShadow: 1,
                      '&:hover': {
                        bgcolor: 'error.light',
                        color: 'error.contrastText',
                      },
                    }}
                  >
                    <Close fontSize="small" />
                  </IconButton>
                </Box>
              ))}
            </Box>
          </Box>
        )}
      </Box>

      {/* Dashed Divider */}
      <Box
        sx={{
          mb: 2,
          height: '2px',
          borderTop: '2px dashed',
          borderColor: 'grey.400',
        }}
      />

      {/* Vehicle Info Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          mb: 1,
          flexWrap: 'wrap',
        }}
      >
        <Typography variant="body2" fontWeight="bold" color="text.primary">
          {route.vehicle.vehicleNo}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          |
        </Typography>
        <Typography variant="body2" fontWeight="bold" color="text.primary">
          {route.vehicle.driver}
        </Typography>
      </Box>

      {/* Capacity Section */}
      <Box sx={{ mb: 2 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 0.5,
          }}
        >
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ mt: 0.5, display: 'block' }}
          >
            {t('jobPlanner.available')}: {availableSpace}{' '}
            {t('jobPlanner.items')}
          </Typography>
          <Typography variant="body2" color={getCapacityColor()}>
            {totalItems}/{capacity} {t('jobPlanner.items')}
          </Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={Math.min(filledPercentage, 100)}
          color={getCapacityColor()}
          sx={{ height: 6, borderRadius: 1 }}
        />
      </Box>

      {/* Action Icons and Save Route Button - Bottom Section */}
      <Box
        sx={{
          mt: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
        }}
      >
        {/* Action Icons */}
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton
            size="small"
            onClick={() => onShowInfo?.(route)}
            sx={{
              width: 28,
              height: 28,
              bgcolor: '#276CB9',
              color: 'white',
              '&:hover': {
                bgcolor: '#1e5a9e',
              },
            }}
          >
            <Info fontSize="small" />
          </IconButton>

          <IconButton
            size="small"
            onClick={() => onShowLocation?.(route)}
            sx={{
              width: 28,
              height: 28,
              bgcolor: '#8B322C',
              color: 'white',
              '&:hover': {
                bgcolor: '#7a2b24',
              },
            }}
          >
            <LocationOn fontSize="small" />
          </IconButton>

          <IconButton
            size="small"
            onClick={() => onShowMore?.(route)}
            sx={{
              width: 28,
              height: 28,
              bgcolor: '#313131',
              color: 'white',
              '&:hover': {
                bgcolor: '#252525',
              },
            }}
          >
            <MoreHoriz fontSize="small" />
          </IconButton>
        </Box>

        {/* Save Route Button */}
        <Button
          variant="text"
          onClick={() => onSaveRoute?.(route)}
          disabled={route.branches.length === 0}
          sx={{
            color: '#276CB9',
            textTransform: 'none',
            fontWeight: 500,
            fontSize: '0.875rem',
            minWidth: 'auto',
            padding: '4px 8px',
            '&:hover': {
              bgcolor: 'rgba(39, 108, 185, 0.04)',
            },
            '&:disabled': {
              color: 'grey.400',
            },
          }}
        >
          {t('jobPlanner.saveRoute')}
        </Button>
      </Box>
    </Paper>
  );
}
