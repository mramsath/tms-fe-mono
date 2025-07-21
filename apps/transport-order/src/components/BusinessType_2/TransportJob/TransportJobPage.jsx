// src/App.jsx
import React, { useState, useMemo } from 'react';
import { DndContext, DragOverlay } from '@dnd-kit/core';
import {
  Box,
  Typography,
  Paper,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Snackbar,
  Alert,
  Chip,
} from '@mui/material';
import { vehicles, outlets } from './data';
import OutletsSection from './components/OutletsSection';
import RoutesSection from './components/RoutesSection';
import { StatusIndicators } from '@tms/shared';
import { useTranslation } from 'react-i18next';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

export default function TransportJobPage() {
  const { t } = useTranslation('transportOrder');
  // Initialize routes with all vehicles
  const [routes, setRoutes] = useState(
    vehicles.map((vehicle, index) => ({
      id: `route${index + 1}`,
      routeName: `Route ${String.fromCharCode(65 + index)}`,
      vehicle: vehicle,
      branches: [],
    }))
  );

  const [activeId, setActiveId] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'error',
  });
  const [selectedShift, setSelectedShift] = useState('Morning');

  const shiftStatuses = [
    { status: t('jobPlanner.morning') },
    { status: t('jobPlanner.night') },
  ];

  const handleShiftClick = (shift) => {
    setSelectedShift(shift);
  };
  // Get all branches from all outlets
  const allBranches = useMemo(() => {
    return outlets.flatMap((outlet) => outlet.branches);
  }, []);

  // Calculate available branches (not assigned to any route)
  const availableBranches = useMemo(() => {
    const assignedBranchIds = routes
      .flatMap((r) => r.branches)
      .map((b) => b.id);
    return allBranches.filter((b) => !assignedBranchIds.includes(b.id));
  }, [routes, allBranches]);

  const onDragStart = ({ active }) => {
    setActiveId(active.id);
  };

  const onDragEnd = ({ active, over }) => {
    setActiveId(null);

    if (!over) return;

    const routeId = over.id;
    const data = active.data.current;

    if (data?.type === 'branch') {
      const targetRoute = routes.find((r) => r.id === routeId);

      if (!targetRoute) {
        console.log('Target route not found:', routeId);
        return;
      }

      // Check if branch already exists in the route
      const branchExists = targetRoute.branches.some(
        (b) => b.id === data.branch.id
      );
      if (branchExists) {
        setSnackbar({
          open: true,
          message: t('jobPlanner.alreadyAssigned', {
            branch: data.branch.name,
          }),
          severity: 'warning',
        });
        return;
      }

      // Calculate current capacity usage
      const currentItems = targetRoute.branches.reduce(
        (sum, branch) => sum + branch.itemCount,
        0
      );
      const newTotalItems = currentItems + data.branch.itemCount;
      const availableCapacity = targetRoute.vehicle.capacity - currentItems;

      // Check capacity constraint
      if (newTotalItems > targetRoute.vehicle.capacity) {
        setSnackbar({
          open: true,
          message: t('jobPlanner.cannotAddBranch', {
            branch: data.branch.name,
            count: data.branch.itemCount,
            route: targetRoute.routeName,
            capacity: availableCapacity,
          }),
          severity: 'error',
        });
        return;
      }

      // Add branch to route
      setRoutes((prev) =>
        prev.map((r) => {
          if (r.id !== routeId) return r;
          return { ...r, branches: [...r.branches, data.branch] };
        })
      );

      setSnackbar({
        open: true,
        message: t('jobPlanner.addedToRoute', {
          branch: data.branch.name,
          count: data.branch.itemCount,
          route: targetRoute.routeName,
        }),
        severity: 'success',
      });
    }
  };

  const removeBranch = (routeId, branchId) => {
    const route = routes.find((r) => r.id === routeId);
    const branch = route?.branches.find((b) => b.id === branchId);

    setRoutes((prev) =>
      prev.map((r) =>
        r.id === routeId
          ? { ...r, branches: r.branches.filter((b) => b.id !== branchId) }
          : r
      )
    );

    if (branch) {
      setSnackbar({
        open: true,
        message: t('jobPlanner.removedFromRoute', { branch: branch.name }),
        severity: 'info',
      });
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Find the active dragging item for overlay
  const activeBranch = activeId
    ? allBranches.find((branch) => `branch-${branch.id}` === activeId)
    : null;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <DndContext onDragStart={onDragStart} onDragEnd={onDragEnd}>
        <Box
          sx={{
            display: 'flex',
            p: 2,
            gap: 2,
            height: {lg:'85vh', md: '90vh'},
            bgcolor: '#f7f7f7',
          }}
        >
          {/* Left Panel: Outlets with Branches */}
          <Box display={'flex'} flexDirection={'column'}>
            <Box sx={{ mb: 2 }}>
              <StatusIndicators
                statuses={shiftStatuses}
                selectedStatus={selectedShift}
                handleStatusClick={handleShiftClick}
              />
            </Box>

            <OutletsSection
              outlets={outlets}
              availableBranches={availableBranches}
            />
          </Box>

          {/* Right Panel: Vehicle Routes */}
          <RoutesSection routes={routes} onRemoveBranch={removeBranch} />
        </Box>

        <DragOverlay>
          {activeBranch ? (
            <Paper
              elevation={6}
              sx={{
                p: 1.5,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                borderRadius: 1.5,
                opacity: 0.9,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <span>🏢</span>
                <Typography variant="body2" fontWeight="medium">
                  {activeBranch.name}
                </Typography>
                <Chip
                  label={activeBranch.itemCount}
                  size="small"
                  sx={{
                    bgcolor: 'background.paper',
                    color: 'primary.main',
                    fontWeight: 'bold',
                  }}
                />
              </Box>
            </Paper>
          ) : null}
        </DragOverlay>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </DndContext>
    </ThemeProvider>
  );
}
