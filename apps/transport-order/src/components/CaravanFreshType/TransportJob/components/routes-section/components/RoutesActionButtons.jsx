import React from 'react';
import { Box, Button, Tooltip } from '@mui/material';
import { GenericSearch, SplitButton, LoadingSpinner } from '@tms/shared';
import { useTranslation } from 'react-i18next';
import RefreshIcon from '@mui/icons-material/Refresh';
import DatePickerSection from './DatePickerSection';

export default function RoutesActionButtons({
  routeSearch,
  setRouteSearch,
  selectedDate,
  isPastDate,
  isToday,
  refreshing,
  routesLoading,
  onRefresh,
  // For today/future dates
  hasPendingChanges,
  hasOverloadedRoutes,
  selectedTempRouteIds,
  onClearTemporaryRoutes,
  selectedScheduleIds,
  onBulkDeletePermanentRoutes,
  // For past dates
  onUseTemplate,
  isUsingTemplate,
  // Execute routes
  executeRoutesLabel,
  onExecuteRoutes,
  isExecutingRoutes,
  hasSelectedOverloadedRoutes,

  onUpdateAllRoutes,
  isUpdatingPlan,
  updateAllRouteLabel,
  // Create route
  onCreateRoute,
  showOutletsSection,
  // Run scheduler
  onRunScheduler,
  isRunningScheduler = false,
  // Date picker
  formatDate,
  onDateChange,
}) {
  const { t } = useTranslation('transportOrder');

  return (
    <Box
      sx={{
        display: 'flex',
        gap: { xs: 0.5, sm: 1, md: 1 },
        alignItems: 'center',
        flexWrap: 'nowrap',
        justifyContent: {
          xs: 'flex-start',
          sm: 'flex-end',
          md: 'flex-end',
        },
        flex: '0 0 auto',
        minWidth: 0,
      }}
    >
      {/* Route search */}
      {/* <Box
        sx={{
          width: showOutletsSection
            ? { xs: 140, sm: 120, md: 150 }
            : { xs: 160, sm: 150, md: 180 },
          height: { xs: '36px', sm: '36px', md: '36px' },
          // Target the GenericSearch container
          '& > div': {
            height: { xs: '40px', sm: '38px', md: '36px' },
          },
          '& .MuiTextField-root': {
            height: { xs: '40px', sm: '38px', md: '36px' },
            width: '100% !important',
          },
          '& .MuiInputBase-root': {
            height: { xs: '40px', sm: '38px', md: '36px' },
            minHeight: { xs: '40px', sm: '38px', md: '36px' },
          },
          '& .MuiOutlinedInput-input': {
            padding: {
              xs: '8px 12px',
              sm: '7px 12px',
              md: '6px 12px',
            },
            fontSize: { xs: '0.75rem', sm: '0.8rem', md: '0.875rem' },
          },
          '& > div > div:last-child': {
            display: 'none',
          },
          '& > div > div:first-of-type': {
            width: '100% !important',
            height: { xs: '40px', sm: '38px', md: '36px' },
          },
          '& .MuiOutlinedInput-root': {
            height: { xs: '40px', sm: '38px', md: '36px' },
            borderTopRightRadius: '4px !important',
            borderBottomRightRadius: '4px !important',
            '& fieldset': {
              borderTopRightRadius: '4px !important',
              borderBottomRightRadius: '4px !important',
            },
            '&.Mui-focused fieldset': {
              borderRight: '2px solid #1976d2 !important',
            },
          },
        }}
      >
        <GenericSearch
          placeholder={t('jobPlanner.searchRoutes') || 'Search...'}
          value={routeSearch}
          onSearch={setRouteSearch}
          isMobile={false}
        />
      </Box> */}

      <Button
        variant="outlined"
        size="small"
        startIcon={
          refreshing ? (
            <LoadingSpinner
              variant="dotted-circle"
              size={18}
              color="primary"
              showMessage={false}
            />
          ) : (
            <RefreshIcon sx={{ fontSize: 18 }} />
          )
        }
        onClick={onRefresh}
        disabled={refreshing || isExecutingRoutes || routesLoading}
        sx={{
          color: 'primary.main',
          borderColor: 'primary.main',
          textTransform: 'none',
          minWidth: 100,
          height: 36,
          '&:disabled': {
            color: 'rgba(0, 0, 0, 0.26)',
            borderColor: 'rgba(0, 0, 0, 0.12)',
          },
        }}
      >
        {'Refresh'}
      </Button>

      {/* Date Picker - always shown directly left of Execute button */}
      <DatePickerSection
        selectedDate={selectedDate}
        formatDate={formatDate}
        onDateChange={onDateChange}
        isToday={isToday}
      />

      {/* Conditional buttons based on selected date */}
      {!isPastDate(selectedDate) ? (
        // For today's and future dates: Show Execute button and Clear Temp Routes button
        <>
          {/* Execute Routes button - always visible, disabled until routes are selected */}
          <Tooltip
            title={
              selectedScheduleIds.size === 0
                ? t('jobPlanner.selectRoutesToExecute') ||
                  'Select routes to execute'
                : hasSelectedOverloadedRoutes()
                ? t('jobPlanner.cannotExecuteOverloadedRoutes') ||
                  'Cannot execute routes with overloaded capacity. Please fix the overloaded routes before executing.'
                : isExecutingRoutes
                ? t('jobPlanner.executingRoutesTooltip') ||
                  'Executing routes. Please wait...'
                : executeRoutesLabel
            }
            disableHoverListener={
              selectedScheduleIds.size > 0 &&
              !hasSelectedOverloadedRoutes() &&
              !isExecutingRoutes
            }
          >
            <span>
              <Button
                variant="contained"
                color="primary"
                onClick={onExecuteRoutes}
                disabled={
                  selectedScheduleIds.size === 0 ||
                  hasSelectedOverloadedRoutes() ||
                  isExecutingRoutes
                }
                sx={{
                  minWidth: showOutletsSection
                    ? { xs: '120px', sm: '85px', md: '100px' }
                    : { xs: '140px', sm: '100px', md: '120px' },
                  height: { xs: '40px', sm: '36px', md: '36px' },
                  fontSize: { xs: '9px', sm: '12px', md: '12px' },
                  px: { xs: 2, sm: 1, md: 1.25 },
                  opacity:
                    selectedScheduleIds.size === 0 ||
                    hasPendingChanges ||
                    hasSelectedOverloadedRoutes() ||
                    isExecutingRoutes
                      ? 1
                      : 1,

                  textTransform: 'none',
                }}
              >
                {executeRoutesLabel}
              </Button>
            </span>
          </Tooltip>

          {/* Clear Temporary Routes button - only show when temporary routes are selected */}
          {selectedTempRouteIds.size > 0 && (
            <Tooltip
              title={`Clear ${
                selectedTempRouteIds.size
              } selected temporary route${
                selectedTempRouteIds.size > 1 ? 's' : ''
              }`}
            >
              <Button
                variant="outlined"
                color="warning"
                onClick={onClearTemporaryRoutes}
                sx={{
                  minWidth: { xs: '120px', sm: '110px', md: '100px' },
                  height: { xs: '40px', sm: '38px', md: '36px' },
                  fontSize: { xs: '9px', sm: '10px', md: '11px' },
                  px: { xs: 1.5, sm: 1.25, md: 1 },
                }}
              >
                {showOutletsSection
                  ? `Clear Temp (${selectedTempRouteIds.size})`
                  : `Clear Temporary Routes (${selectedTempRouteIds.size})`}
              </Button>
            </Tooltip>
          )}
        </>
      ) : (
        // For past dates: Show Use Template button
        <Button
          variant="contained"
          color="secondary"
          onClick={onUseTemplate}
          disabled={selectedScheduleIds.size === 0 || isUsingTemplate}
          sx={{
            minWidth: { xs: '140px', sm: '120px', md: '120px' },
            height: { xs: '40px', sm: '38px', md: '36px' },
            fontSize: { xs: '9px', sm: '12px', md: '12px' },
            px: { xs: 2, sm: 1, md: 1.25 },
            opacity:
              selectedScheduleIds.size === 0 || isUsingTemplate ? 0.6 : 1,

            textTransform: 'none',
          }}
        >
          {isUsingTemplate
            ? t('jobPlanner.usingTemplate') || 'Using Template...'
            : t('jobPlanner.useTemplates') || 'Use Template'}
        </Button>
      )}

      {!isPastDate(selectedDate) && (
        <SplitButton
          label={t('jobPlanner.assignRoute') || 'Assign Route'}
          onLabelClick={() => onCreateRoute()}
          showDropdown={true}
          onExport={null}
          onDeleteAll={() => {
            onBulkDeletePermanentRoutes();
          }}
          deleteAllDisabled={selectedScheduleIds.size === 0}
          deleteAllDisabledTooltip={
            t('jobPlanner.selectRoutesToDelete') || 'Select routes to delete'
          }
          deleteAllLabel={
            selectedScheduleIds.size > 0
              ? showOutletsSection
                ? `Delete (${selectedScheduleIds.size})`
                : `Delete Routes (${selectedScheduleIds.size})`
              : 'Delete'
          }
          onRunScheduler={onRunScheduler}
          runSchedulerLabel={t('jobPlanner.runScheduler') || 'Run Scheduler'}
          runSchedulerDisabled={isRunningScheduler}
          runSchedulerDisabledTooltip={
            isRunningScheduler
              ? t('jobPlanner.runningScheduler') ||
                'Running scheduler. Please wait...'
              : ''
          }
          onExecuteRoutes={onExecuteRoutes}
          executeRoutesLabel={executeRoutesLabel}
          executeRoutesDisabled={
            selectedScheduleIds.size === 0 ||
            hasSelectedOverloadedRoutes() ||
            isExecutingRoutes
          }
          executeRoutesTooltip={
            selectedScheduleIds.size === 0
              ? t('jobPlanner.selectRoutesToExecute') ||
                'Select routes to execute'
              : hasSelectedOverloadedRoutes()
              ? t('jobPlanner.cannotExecuteOverloadedRoutes') ||
                'Cannot execute routes with overloaded capacity. Please fix the overloaded routes before executing.'
              : isExecutingRoutes
              ? t('jobPlanner.executingRoutesTooltip') ||
                'Executing routes. Please wait...'
              : executeRoutesLabel
          }
          onUpdateAllRoutes={onUpdateAllRoutes}
          updateRoutesDisabled={
            isUpdatingPlan ||
            hasSelectedOverloadedRoutes() ||
            selectedScheduleIds.size === 0
          }
          updateAllRouteLabel={updateAllRouteLabel}
          onUpdateAllRoutesTooltip={
            selectedScheduleIds.size === 0
              ? 'Select routes to update'
              : hasSelectedOverloadedRoutes()
              ? 'Cannot save routes with overloaded capacity. Please fix the overloaded routes before saving.'
              : isUpdatingPlan
              ? 'Updating plan. Please wait...'
              : updateAllRouteLabel
          }
          isExecutingRoutes={isExecutingRoutes}
          isRunningScheduler={isRunningScheduler}
          isUpdatingPlan={isUpdatingPlan}
          sx={{
            // minWidth: showOutletsSection
            //   ? { xs: '130px', sm: '110px', md: '120px' }
            //   : { xs: '150px', sm: '125px', md: '130px' },
            '& .MuiButton-root': {
              textTransform: 'none',
              height: {
                xs: '40px !important',
                sm: '36px !important',
                md: '36px !important',
              },
              fontSize: { xs: '9px', sm: '8.5px', md: '11px' },
              px: { xs: 1.5, sm: 1, md: 1 },
            },
          }}
        />
      )}
      {/* {isPastDate(selectedDate) && (
        <Button
          variant="contained"
          onClick={() => onCreateRoute()}
          disabled={true}
          sx={{
            minWidth: { xs: '150px', sm: '120px', md: '130px' },
            textTransform: 'none',
            height: {
              xs: '40px !important',
              sm: '38px !important',
              md: '36px !important',
            },
            fontSize: { xs: '9px', sm: '10px', md: '12px' },
            px: { xs: 1.5, sm: 1.25, md: 1 },
            opacity: 0.6,
          }}
        >
          {t('jobPlanner.assignRoute') || 'Assign Route'}
        </Button>
      )} */}
    </Box>
  );
}
