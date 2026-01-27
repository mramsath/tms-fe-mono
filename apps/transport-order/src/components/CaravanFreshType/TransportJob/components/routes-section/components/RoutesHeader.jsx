import React from 'react';
import {
  Box,
  Typography,
  Button,
  FormControlLabel,
  Checkbox,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import {
  Close,
  Menu,
  FormatListBulleted as ViewList,
  GridView as ViewModule,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import DatePickerSection from './DatePickerSection';
import RoutesActionButtons from './RoutesActionButtons';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import GridViewIcon from '@mui/icons-material/GridView';

export default function RoutesHeader({
  showOutletsSection,
  onToggleOutletsSection,
  selectedDate,
  formatDate,
  onDateChange,
  isToday,
  isPastDate,
  // Selection checkboxes
  getSelectableRouteScheduleIdsForTemplate,
  isAllTemplateSelected,
  handleTemplateSelectAllToggle,
  selectedScheduleIds,
  getSelectablePermanentRouteIds,
  isAllPermanentSelected,
  handlePermanentSelectAllToggle,
  selectedTempRouteIds,
  getSelectableTempRouteIds,
  isAllTempSelected,
  handleTempSelectAllToggle,
  // Layout variant
  variant = 'default', // 'default' or 'compact'
  // Action buttons props
  routeSearch,
  setRouteSearch,
  hasPendingChanges,
  hasOverloadedRoutes,
  lastUpdateSuccess,
  isUpdatingPlan,
  onUpdateAllRoutes,
  onClearTemporaryRoutes,
  onBulkDeletePermanentRoutes,
  onUseTemplate,
  isUsingTemplate,
  executeRoutesLabel,
  onExecuteRoutes,
  isExecutingRoutes,
  hasSelectedOverloadedRoutes,
  onCreateRoute,
  // Run scheduler
  onRunScheduler,
  isRunningScheduler = false,
  viewMode = 'grid',
  onViewModeChange,
}) {
  const { t } = useTranslation('transportOrder');

  const handleViewModeChange = (event, newMode) => {
    if (newMode !== null && onViewModeChange) {
      onViewModeChange(newMode);
    }
  };

  if (variant === 'compact') {
    // Two-row layout when outlets section is open
    return (
      <Box
        sx={{
          mb: { xs: 0.5, sm: 0.75, md: 1 },
          flexShrink: 0,
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: { xs: 1, sm: 0.75, md: 0.5 },
        }}
      >
        {/* First Row: Toggle Button, Title, Select All, Date Picker */}
        <Box
          display={'flex'}
          sx={{
            flex: { xs: 'auto', md: '1' },
            flexDirection: { xs: 'column', sm: 'row' },
            gap: { xs: 1, sm: 0.5, md: 0.25 },
            alignItems: { xs: 'stretch', sm: 'center' },
            justifyContent: 'space-between',
            minWidth: 0,
          }}
        >
          <Box
            display={'flex'}
            alignItems={'center'}
            flexWrap={'nowrap'}
            gap={{ xs: 1, sm: 0.75, md: 0.5 }}
          >
            {/* Toggle Button for Outlets Section */}
            <Button
              variant="outlined"
              startIcon={showOutletsSection ? <Close /> : <Menu />}
              onClick={onToggleOutletsSection}
              sx={{
                textTransform: 'none',
                borderRadius: 2,
                px: { xs: 1, sm: 1, md: 0.75 },
                py: { xs: 0.25, sm: 0.375, md: 0.25 },
                borderColor: 'primary.main',
                color: 'primary.main',
                fontSize: { xs: '0.65rem', sm: '0.7rem', md: '0.65rem' },
                minWidth: 'auto',
                height: { xs: '40px', sm: '40px', md: '36px' },
                '&:hover': {
                  backgroundColor: 'primary.main',
                  color: 'white',
                },
              }}
            >
              {showOutletsSection ? 'Hide' : 'Show'}
            </Button>

            <Typography
              fontWeight={600}
              sx={{
                fontSize: { xs: '0.875rem', sm: '1rem', md: '1.125rem' },
              }}
            >
              {/* {t('jobPlanner.planYourRoute')} */}
            </Typography>

            {/* Select All Checkboxes */}
            {isPastDate(selectedDate) &&
              getSelectableRouteScheduleIdsForTemplate().length > 0 && (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={isAllTemplateSelected()}
                      onChange={handleTemplateSelectAllToggle}
                      size="small"
                      sx={{
                        color: 'primary.main',
                        '&.Mui-checked': {
                          color: 'primary.main',
                        },
                      }}
                    />
                  }
                  label={
                    <Typography
                      variant="body2"
                      sx={{ fontSize: '0.875rem', color: 'text.secondary' }}
                    >
                      {t('jobPlanner.selectAllRoutes') || 'Select All Routes'}
                    </Typography>
                  }
                />
              )}

            {!isPastDate(selectedDate) &&
              selectedScheduleIds.size > 0 &&
              getSelectablePermanentRouteIds().length > 0 && (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={isAllPermanentSelected()}
                      onChange={handlePermanentSelectAllToggle}
                      size="small"
                      sx={{
                        color: 'secondary.main',
                        '&.Mui-checked': {
                          color: 'secondary.main',
                        },
                      }}
                    />
                  }
                  label={
                    <Typography
                      variant="body2"
                      sx={{ fontSize: '0.875rem', color: 'text.secondary' }}
                    >
                      {t('jobPlanner.selectAllPermanentRoutes') ||
                        'Select All Permanent'}
                    </Typography>
                  }
                />
              )}

            {!isPastDate(selectedDate) &&
              selectedTempRouteIds.size > 0 &&
              getSelectableTempRouteIds().length > 0 && (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={isAllTempSelected()}
                      onChange={handleTempSelectAllToggle}
                      size="small"
                      sx={{
                        color: 'warning.main',
                        '&.Mui-checked': {
                          color: 'warning.main',
                        },
                      }}
                    />
                  }
                  label={
                    <Typography
                      variant="body2"
                      sx={{ fontSize: '0.875rem', color: 'text.secondary' }}
                    >
                      {t('jobPlanner.selectAllTempRoutes') || 'Select All Temp'}
                    </Typography>
                  }
                />
              )}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* View Toggle Buttons */}

            <DatePickerSection
              selectedDate={selectedDate}
              formatDate={formatDate}
              onDateChange={onDateChange}
              isToday={isToday}
            />
          </Box>
        </Box>

        {/* Second Row: Search, Use Template, Assign Route buttons */}
        <RoutesActionButtons
          routeSearch={routeSearch}
          setRouteSearch={setRouteSearch}
          selectedDate={selectedDate}
          isPastDate={isPastDate}
          isToday={isToday}
          hasPendingChanges={hasPendingChanges}
          hasOverloadedRoutes={hasOverloadedRoutes}
          selectedTempRouteIds={selectedTempRouteIds}
          onClearTemporaryRoutes={onClearTemporaryRoutes}
          selectedScheduleIds={selectedScheduleIds}
          onBulkDeletePermanentRoutes={onBulkDeletePermanentRoutes}
          onUseTemplate={onUseTemplate}
          isUsingTemplate={isUsingTemplate}
          executeRoutesLabel={executeRoutesLabel}
          onExecuteRoutes={onExecuteRoutes}
          isExecutingRoutes={isExecutingRoutes}
          hasSelectedOverloadedRoutes={hasSelectedOverloadedRoutes}
          onCreateRoute={onCreateRoute}
          showOutletsSection={showOutletsSection}
          onRunScheduler={onRunScheduler}
          isRunningScheduler={isRunningScheduler}
          onUpdateAllRoutes={onUpdateAllRoutes}
          isUpdatingPlan={isUpdatingPlan}
          updateAllRouteLabel={
            isUpdatingPlan
              ? 'Saving routes...'
              : selectedScheduleIds.size > 0
                ? `Save Routes (${selectedScheduleIds.size})`
                : 'Save Routes'
          }
        />
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={handleViewModeChange}
          size="small"
          sx={{
            '& .MuiToggleButton-root': {
              border: '1px solid rgba(0, 0, 0, 0.12)',
              px: {
                xs: 1,
                '@media (min-width: 820px) and (max-width: 1180px)': 1,
                sm: 1,
              },
              minWidth: {
                xs: 40,
                '@media (min-width: 820px) and (max-width: 1180px)': 42,
                sm: 44,
              },
              height: {
                xs: 36,
                '@media (min-width: 820px) and (max-width: 1180px)': 36,
                sm: 36,
              },
              '&.Mui-selected': {
                backgroundColor: 'primary.backgroundSecondary',
                borderColor: 'black',
                '&:hover': {
                  backgroundColor: 'primary.backgroundSecondary',
                  borderColor: 'primary.backgroundSecondary',
                },
              },
              '&:hover': {
                backgroundColor: 'action.hover',
                borderColor: 'black',
              },
            },
          }}
        >
          <ToggleButton value="grid">
            <GridViewIcon
              fontSize="small"
              sx={{
                fontSize: {
                  xs: '1.1rem',
                  '@media (min-width: 820px) and (max-width: 1180px)':
                    '1.15rem',
                  sm: '1.2rem',
                },
              }}
            />
            {/* <ViewModule sx={{ fontSize: 18 }} /> */}
          </ToggleButton>
          <ToggleButton value="table">

            <FormatListBulletedIcon
              fontSize="small"
              sx={{
                fontSize: {
                  xs: '1.1rem',
                  '@media (min-width: 820px) and (max-width: 1180px)':
                    '1.15rem',
                  sm: '1.2rem',
                },
              }}
            />
            {/* <ViewList sx={{ fontSize: 18 }} /> */}
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>
    );
  }

  // Default single-row layout
  return (
    <Box
      display={'flex'}
      sx={{
        mb: { xs: 1, sm: 1.5, md: 2 },
        flexShrink: 0,
        flexDirection: { xs: 'column', sm: 'row' },
        gap: { xs: 1, sm: 0 },
        alignItems: { xs: 'stretch', sm: 'center' },
      }}
      justifyContent={'space-between'}
    >
      <Box display={'flex'} alignItems={'center'}>
        {/* Toggle Button for Outlets Section */}
        <Button
          variant="outlined"
          startIcon={showOutletsSection ? <Close /> : <Menu />}
          onClick={onToggleOutletsSection}
          sx={{
            textTransform: 'none',
            borderRadius: 2,
            px: { xs: 1, sm: 1, md: 0.75 },
            py: { xs: 0.25, sm: 0.375, md: 0.25 },
            height: { xs: '40px', sm: '40px', md: '36px' },
            mr: { xs: 1, sm: 1.5, md: 2 },
            borderColor: 'primary.main',
            color: 'primary.main',
            fontSize: { xs: '0.65rem', sm: '0.7rem', md: '0.75rem' },
            minWidth: 'auto',
            '&:hover': {
              backgroundColor: 'primary.main',
              color: 'white',
            },
          }}
        >
          {showOutletsSection ? 'Hide' : 'Show Outlets'}
        </Button>

        <Typography
          fontWeight={600}
          mr={{ xs: 1, sm: 1.5, md: 2 }}
          sx={{
            fontSize: { xs: '0.875rem', sm: '1rem', md: '1.125rem' },
          }}
        >
          {/* {t('jobPlanner.planYourRoute')} */}
        </Typography>

        {/* Select All Checkboxes */}
        {isPastDate(selectedDate) &&
          getSelectableRouteScheduleIdsForTemplate().length > 0 && (
            <FormControlLabel
              control={
                <Checkbox
                  checked={isAllTemplateSelected()}
                  onChange={handleTemplateSelectAllToggle}
                  size="small"
                  sx={{
                    color: 'primary.main',
                    '&.Mui-checked': {
                      color: 'primary.main',
                    },
                  }}
                />
              }
              label={
                <Typography
                  variant="body2"
                  sx={{ fontSize: '0.875rem', color: 'text.secondary' }}
                >
                  {t('jobPlanner.selectAllRoutes') || 'Select All Routes'}
                </Typography>
              }
              sx={{ mr: 2 }}
            />
          )}

        {!isPastDate(selectedDate) &&
          selectedScheduleIds.size > 0 &&
          getSelectablePermanentRouteIds().length > 0 && (
            <FormControlLabel
              control={
                <Checkbox
                  checked={isAllPermanentSelected()}
                  onChange={handlePermanentSelectAllToggle}
                  size="small"
                  sx={{
                    color: 'secondary.main',
                    '&.Mui-checked': {
                      color: 'secondary.main',
                    },
                  }}
                />
              }
              label={
                <Typography
                  variant="body2"
                  sx={{ fontSize: '0.875rem', color: 'text.secondary' }}
                >
                  {t('jobPlanner.selectAllPermanentRoutes') ||
                    'Select All Permanent'}
                </Typography>
              }
              sx={{ mr: 2 }}
            />
          )}

        {!isPastDate(selectedDate) &&
          selectedTempRouteIds.size > 0 &&
          getSelectableTempRouteIds().length > 0 && (
            <FormControlLabel
              control={
                <Checkbox
                  checked={isAllTempSelected()}
                  onChange={handleTempSelectAllToggle}
                  size="small"
                  sx={{
                    color: 'warning.main',
                    '&.Mui-checked': {
                      color: 'warning.main',
                    },
                  }}
                />
              }
              label={
                <Typography
                  variant="body2"
                  sx={{ fontSize: '0.875rem', color: 'text.secondary' }}
                >
                  {t('jobPlanner.selectAllTempRoutes') || 'Select All Temp'}
                </Typography>
              }
              sx={{ mr: 2 }}
            />
          )}
      </Box>

      <Box
        sx={{
          width: { xs: '100%', sm: 'auto' },
          display: 'flex',
          gap: { xs: 0.5, sm: 0.75, md: 1 },
          alignItems: 'center',
          flexWrap: { xs: 'wrap', sm: 'nowrap' },
          justifyContent: { xs: 'flex-start', sm: 'flex-end' },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* View Toggle Buttons */}

          <DatePickerSection
            selectedDate={selectedDate}
            formatDate={formatDate}
            onDateChange={onDateChange}
            isToday={isToday}
          />
        </Box>

        <RoutesActionButtons
          routeSearch={routeSearch}
          setRouteSearch={setRouteSearch}
          selectedDate={selectedDate}
          isPastDate={isPastDate}
          isToday={isToday}
          hasPendingChanges={hasPendingChanges}
          hasOverloadedRoutes={hasOverloadedRoutes}
          selectedTempRouteIds={selectedTempRouteIds}
          onClearTemporaryRoutes={onClearTemporaryRoutes}
          selectedScheduleIds={selectedScheduleIds}
          onBulkDeletePermanentRoutes={onBulkDeletePermanentRoutes}
          onUseTemplate={onUseTemplate}
          isUsingTemplate={isUsingTemplate}
          executeRoutesLabel={executeRoutesLabel}
          onExecuteRoutes={onExecuteRoutes}
          isExecutingRoutes={isExecutingRoutes}
          hasSelectedOverloadedRoutes={hasSelectedOverloadedRoutes}
          onCreateRoute={onCreateRoute}
          showOutletsSection={showOutletsSection}
          onRunScheduler={onRunScheduler}
          isRunningScheduler={isRunningScheduler}
          onUpdateAllRoutes={onUpdateAllRoutes}
          isUpdatingPlan={isUpdatingPlan}
          updateAllRouteLabel={
            isUpdatingPlan
              ? 'Saving routes...'
              : selectedScheduleIds.size > 0
                ? `Save Routes (${selectedScheduleIds.size})`
                : 'Save Routes'
          }
        />
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={handleViewModeChange}
          size="small"
          sx={{
            '& .MuiToggleButton-root': {
              border: '1px solid rgba(0, 0, 0, 0.12)',
              px: {
                xs: 1,
                '@media (min-width: 820px) and (max-width: 1180px)': 1,
                sm: 1,
              },
              minWidth: {
                xs: 40,
                '@media (min-width: 820px) and (max-width: 1180px)': 42,
                sm: 44,
              },
              height: {
                xs: 36,
                '@media (min-width: 820px) and (max-width: 1180px)': 36,
                sm: 36,
              },
              '&.Mui-selected': {
                backgroundColor: 'primary.backgroundSecondary',
                borderColor: 'black',
                '&:hover': {
                  backgroundColor: 'primary.backgroundSecondary',
                  borderColor: 'primary.backgroundSecondary',
                },
              },
              '&:hover': {
                backgroundColor: 'action.hover',
                borderColor: 'black',
              },
            },
          }}
        >

          <ToggleButton value="grid">
            <GridViewIcon
              fontSize="small"
              sx={{
                fontSize: {
                  xs: '1.1rem',
                  '@media (min-width: 820px) and (max-width: 1180px)':
                    '1.15rem',
                  sm: '1.2rem',
                },
              }}
            />
            {/* <ViewModule sx={{ fontSize: 18 }} /> */}
          </ToggleButton>
          <ToggleButton value="table">

            <FormatListBulletedIcon
              fontSize="small"
              sx={{
                fontSize: {
                  xs: '1.1rem',
                  '@media (min-width: 820px) and (max-width: 1180px)':
                    '1.15rem',
                  sm: '1.2rem',
                },
              }}
            />
            {/* <ViewList sx={{ fontSize: 18 }} /> */}
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>
    </Box>
  );
}
