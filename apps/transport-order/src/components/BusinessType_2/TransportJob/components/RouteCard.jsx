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
  width = 272,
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
    if (filledPercentage > 100) return 'error';
    if (filledPercentage === 100) return 'success'; // Dark green for exactly 100%
    return 'warning'; // Yellow for anything less than 100%
  };

  const getBackgroundColor = () => {
    if (isOver) return 'primary.light';
    
    // No background color when empty (0%)
    if (filledPercentage === 0) return 'transparent';
    
    if (filledPercentage > 100) return 'rgba(211, 47, 47, 0.08)'; // Light red for over 100%
    if (filledPercentage === 100) return 'rgba(46, 125, 50, 0.08)'; // Light green for exactly 100%
  };

  return (
    <Paper
      ref={setNodeRef}
      elevation={isOver ? 8 : 3}
      sx={{
        border: 2,
        borderColor: isOver ? 'primary.main' : 'grey.300',
        bgcolor: getBackgroundColor(),
        p: 1,
        width: width,
        height: 290,
        borderRadius: 3,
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
      {/* Branches Section - Top */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          mb: 1,
        }}
      >
        <Typography variant="caption" fontWeight="bold" gutterBottom sx={{ fontSize: '0.7rem' }}>
          {t('jobPlanner.branches')} ({route.branches.length}):
        </Typography>
        {route.branches.length === 0 ? (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontStyle: 'italic', fontSize: '0.65rem' }}
          >
            {t('jobPlanner.dropBranchesHere')}
          </Typography>
        ) : (
          <Box
            sx={{
              flex: 1,
              overflow: 'hidden',
              maxHeight: 150,
            }}
          >
            <Box
              sx={{
                overflowY: route.branches.length > 3 ? 'auto' : 'visible',
                maxHeight: '100%',
                '&::-webkit-scrollbar': {
                  width: '4px',
                },
                '&::-webkit-scrollbar-track': {
                  background: '#f1f1f1',
                  borderRadius: '2px',
                },
                '&::-webkit-scrollbar-thumb': {
                  background: '#c1c1c1',
                  borderRadius: '2px',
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
                    gap: 0.5,
                    position: 'relative',
                    mb: 0.25,
                  }}
                >
                  {/* Sequence Number */}
                  <Typography
                    sx={{
                      minWidth: 16,
                      height: 16,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.6rem',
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
                      right: 33,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      bgcolor: 'background.paper',
                      boxShadow: 1,
                      width: 20,
                      height: 20,
                      '&:hover': {
                        bgcolor: 'error.light',
                        color: 'error.contrastText',
                      },
                    }}
                  >
                    <Close sx={{ fontSize: 12 }} />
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
          mb: 1,
          height: '1px',
          borderTop: '1px dashed',
          borderColor: 'grey.400',
        }}
      />

      {/* Vehicle Info Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          mb: 1,
          flexWrap: 'wrap',
        }}
      >
        <Typography variant="caption" fontWeight="bold" color="text.primary" sx={{ fontSize: '0.7rem' }}>
          {route.vehicle.vehicleNo}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
          |
        </Typography>
        <Typography variant="caption" fontWeight="bold" color="text.primary" sx={{ fontSize: '0.7rem' }}>
          {route.vehicle.driver}
        </Typography>
      </Box>

      {/* Capacity Section */}
      <Box sx={{ mb: 1 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 0.25,
          }}
        >
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontSize: '0.65rem' }}
          >
            {t('jobPlanner.available')}: {availableSpace} {t('jobPlanner.items')}
          </Typography>
          <Typography variant="caption" color={getCapacityColor()} sx={{ fontSize: '0.7rem' }}>
            {totalItems}/{capacity} {t('jobPlanner.items')}
            {filledPercentage > 100 && (
              <span style={{ color: 'red', fontWeight: 'bold' }}>
                {' '}(+{totalItems - capacity})
              </span>
            )}
          </Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={Math.min(filledPercentage, 100)} // This caps the visual progress at 100%
          color={getCapacityColor()}
          sx={{ height: 4, borderRadius: 1 }}
        />
      </Box>

      {/* Action Icons and Save Route Button - Bottom Section */}
      <Box
        sx={{
          mt: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 0.5,
        }}
      >
        {/* Action Icons */}
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <IconButton
            size="small"
            onClick={() => onShowInfo?.(route)}
            sx={{
              width: 24,
              height: 24,
              bgcolor: '#276CB9',
              color: 'white',
              '&:hover': {
                bgcolor: '#1e5a9e',
              },
            }}
          >
            <Info sx={{ fontSize: 14 }} />
          </IconButton>

          <IconButton
            size="small"
            onClick={() => onShowLocation?.(route)}
            sx={{
              width: 24,
              height: 24,
              bgcolor: '#8B322C',
              color: 'white',
              '&:hover': {
                bgcolor: '#7a2b24',
              },
            }}
          >
            <LocationOn sx={{ fontSize: 14 }} />
          </IconButton>

          <IconButton
            size="small"
            onClick={() => onShowMore?.(route)}
            sx={{
              width: 24,
              height: 24,
              bgcolor: '#313131',
              color: 'white',
              '&:hover': {
                bgcolor: '#252525',
              },
            }}
          >
            <MoreHoriz sx={{ fontSize: 14 }} />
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
            fontSize: '0.75rem',
            minWidth: 'auto',
            padding: '2px 6px',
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
