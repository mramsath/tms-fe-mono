import React from 'react';
import { Box, Button, Tooltip } from '@mui/material';
import { GenericSearch, SplitButton } from '@tms/shared';
import { useTranslation } from 'react-i18next';

export default function RoutesActionButtons({
  routeSearch,
  setRouteSearch,
  selectedDate,
  isPastDate,
  isToday,
  // For today/future dates
  hasPendingChanges,
  hasOverloadedRoutes,
  lastUpdateSuccess,
  isUpdatingPlan,
  onUpdateAllRoutes,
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
  // Create route
  onCreateRoute,
  showOutletsSection,
  // Run scheduler
  onRunScheduler,
  isRunningScheduler = false,
}) {
  const { t } = useTranslation('transportOrder');

  return (
    <Box
      sx={{
        display: 'flex',
        gap: { xs: 0.5, sm: 0.75, md: 0.5 },
        alignItems: 'center',
        flexWrap: { xs: 'wrap', sm: 'nowrap', md: 'nowrap' },
        justifyContent: {
          xs: 'flex-start',
          sm: 'flex-end',
          md: 'flex-end',
        },
        flex: { xs: 'auto', sm: 'auto', md: '0 0 auto' },
        minWidth: 0,
      }}
    >
      {/* Route search */}
      <Box
        sx={{
          width: { xs: 160, sm: 180, md: 160 },
          height: { xs: '40px', sm: '40px', md: '36px' },
          // Target the GenericSearch container
          '& > div': {
            height: { xs: '40px', sm: '40px', md: '36px' } + ' !important',
          },
          '& .MuiTextField-root': {
            height: { xs: '40px', sm: '40px', md: '36px' } + ' !important',
            width: '100% !important',
          },
          '& .MuiInputBase-root': {
            height: { xs: '40px', sm: '40px', md: '36px' } + ' !important',
            minHeight: { xs: '40px', sm: '40px', md: '36px' } + ' !important',
          },
          '& .MuiOutlinedInput-input': {
            height: 'auto !important',
            padding:
              { xs: '8px 12px', sm: '8px 12px', md: '6px 12px' } +
              ' !important',
            fontSize: { xs: '0.75rem', sm: '0.8rem', md: '0.875rem' },
          },
          // Hide the filter icon section and make text field full width with proper borders
          '& > div > div:last-child': {
            display: 'none',
          },
          '& > div > div:first-of-type': {
            width: '100% !important',
            height: { xs: '40px', sm: '40px', md: '36px' } + ' !important',
          },
          // Fix the right side border radius and styling
          '& .MuiOutlinedInput-root': {
            height: { xs: '40px', sm: '40px', md: '36px' } + ' !important',
            borderTopRightRadius: '4px !important',
            borderBottomRightRadius: '4px !important',
            '& fieldset': {
              borderTopRightRadius: '4px !important',
              borderBottomRightRadius: '4px !important',
              borderRight: '1px solid rgba(0, 0, 0, 0.23) !important',
            },
            '&:hover fieldset': {
              borderRight: '1px solid rgba(0, 0, 0, 0.23) !important',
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
      </Box>

      {/* Conditional buttons based on selected date */}
      {!isPastDate(selectedDate) ? (
        // For today's and future dates: Show Save Plan button and Clear Temp Routes button
        <>
          <Tooltip
            title={
              hasOverloadedRoutes()
                ? t('jobPlanner.cannotSaveOverloadedRoutes') ||
                  'Cannot save plan when routes are overloaded'
                : lastUpdateSuccess && !hasPendingChanges
                ? t('jobPlanner.planAlreadySaved') ||
                  'Plan successfully saved. Make changes to enable update again.'
                : !hasPendingChanges
                ? t('jobPlanner.noChangesToSave') || 'No changes to save'
                : hasPendingChanges
                ? t('jobPlanner.saveChangesTooltip') ||
                  'Save pending changes to routes and temporary routes'
                : ''
            }
            disableHoverListener={
              !hasOverloadedRoutes() &&
              hasPendingChanges &&
              !(lastUpdateSuccess && !hasPendingChanges)
            }
          >
            <span>
              <Button
                variant="contained"
                color="primary"
                onClick={onUpdateAllRoutes}
                disabled={
                  !hasPendingChanges ||
                  hasOverloadedRoutes() ||
                  isUpdatingPlan ||
                  (lastUpdateSuccess && !hasPendingChanges)
                }
                sx={{
                  minWidth: { xs: '140px', sm: '130px', md: '120px' },
                  height: { xs: '40px', sm: '38px', md: '36px' },
                  fontSize: { xs: '9px', sm: '10px', md: '11px' },
                  px: { xs: 2, sm: 1.5, md: 1.25 },
                  opacity:
                    !hasPendingChanges ||
                    hasOverloadedRoutes() ||
                    isUpdatingPlan ||
                    (lastUpdateSuccess && !hasPendingChanges)
                      ? 0.6
                      : 1,
                }}
              >
                {isUpdatingPlan
                  ? 'Updating...'
                  : t('jobPlanner.saveRouteSchedule') || 'Update Plan'}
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

          {/* Execute Routes button - only show when permanent routes are selected */}
          {selectedScheduleIds.size > 0 && (
            <Tooltip
              title={
                hasPendingChanges
                  ? t('jobPlanner.updatePlanBeforeExecute') ||
                    'Update the plan before execute.'
                  : hasSelectedOverloadedRoutes()
                  ? t('jobPlanner.cannotExecuteOverloadedRoutes') ||
                    'Cannot execute routes with overloaded capacity. Please fix the overloaded routes before executing.'
                  : isExecutingRoutes
                  ? t('jobPlanner.executingRoutesTooltip') ||
                    'Executing routes. Please wait...'
                  : executeRoutesLabel
              }
              disableHoverListener={
                !hasPendingChanges &&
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
                    hasPendingChanges ||
                    hasSelectedOverloadedRoutes() ||
                    isExecutingRoutes
                  }
                  sx={{
                    minWidth: { xs: '120px', sm: '110px', md: '100px' },
                    height: { xs: '40px', sm: '38px', md: '36px' },
                    fontSize: { xs: '9px', sm: '10px', md: '11px' },
                    px: { xs: 1.5, sm: 1.25, md: 1 },
                    ml: showOutletsSection ? 0 : 1,
                    opacity:
                      hasPendingChanges ||
                      hasSelectedOverloadedRoutes() ||
                      isExecutingRoutes
                        ? 0.6
                        : 1,
                  }}
                >
                  {executeRoutesLabel}
                </Button>
              </span>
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
            minWidth: { xs: '140px', sm: '130px', md: '120px' },
            height: { xs: '40px', sm: '38px', md: '36px' },
            fontSize: { xs: '9px', sm: '10px', md: '11px' },
            px: { xs: 2, sm: 1.5, md: 1.25 },
            opacity: selectedScheduleIds.size === 0 || isUsingTemplate ? 0.6 : 1,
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
              ? t('jobPlanner.runningScheduler') || 'Running scheduler. Please wait...'
              : ''
          }
          sx={{
            minWidth: { xs: '150px', sm: '140px', md: '130px' },
            '& .MuiButton-root': {
              textTransform: 'none',
              height: {
                xs: '40px !important',
                sm: '38px !important',
                md: '36px !important',
              },
              fontSize: { xs: '9px', sm: '10px', md: '11px' },
              px: { xs: 1.5, sm: 1.25, md: 1 },
            },
          }}
        />
      )}
      {isPastDate(selectedDate) && (
        <Button
          variant="contained"
          onClick={() => onCreateRoute()}
          disabled={true}
          sx={{
            minWidth: { xs: '150px', sm: '140px', md: '130px' },
            textTransform: 'none',
            height: {
              xs: '40px !important',
              sm: '38px !important',
              md: '36px !important',
            },
            fontSize: { xs: '9px', sm: '10px', md: '11px' },
            px: { xs: 1.5, sm: 1.25, md: 1 },
            opacity: 0.6,
          }}
        >
          {t('jobPlanner.assignRoute') || 'Assign Route'}
        </Button>
      )}
    </Box>
  );
}

