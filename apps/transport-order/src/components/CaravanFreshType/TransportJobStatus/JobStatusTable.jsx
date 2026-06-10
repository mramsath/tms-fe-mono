import React, { useMemo, useState } from 'react';
import {
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableSortLabel,
  Paper,
  Typography,
  Chip,
  LinearProgress,
  IconButton,
  Avatar,
  Tooltip,
  Box,
} from '@mui/material';
import {
  LocalShipping as LocalShippingIcon,
  LocationOn as LocationOnIcon,
  Visibility as VisibilityIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import {
  getScheduleLabel,
  getScheduleColor,
} from '../../../constants/transportOrderConstants';

const SORT_COLUMNS = {
  jobNo: {
    labelKey: 'jobTrack.jobNo',
    getValue: (job) => Number(job.id) || 0,
  },
  vehicle: {
    labelKey: 'jobTrack.vehicle',
    getValue: (job) => (job.vehicle || '').toLowerCase(),
  },
  route: {
    labelKey: 'jobTrack.route',
    getValue: (job) => (job.route || '').toLowerCase(),
  },
  shift: {
    labelKey: 'orders.shift',
    getValue: (job) => (job.routeScheduleTime || '').toLowerCase(),
  },
  branches: {
    labelKey: 'jobTrack.branches',
    getValue: (job) => Number(job.totalDeliveryPoints) || 0,
  },
  progress: {
    labelKey: 'jobTrack.progress',
    getValue: (job) => Number(job.progress) || 0,
  },
  driver: {
    labelKey: 'jobTrack.driver',
    getValue: (job) => (job.driver?.name || '').toLowerCase(),
  },
  totalCrates: {
    labelKey: 'jobTrack.totalCrates',
    getValue: (job) => Number(job.totalCrates) || 0,
  },
  status: {
    labelKey: 'jobTrack.status',
    getValue: (job) => (job.status || '').toLowerCase(),
  },
};

const compareValues = (a, b) => {
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }
  return String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: 'base',
  });
};

const JobStatusTable = ({
  filteredJobs,
  getRouteTypeColor,
  formatStatus,
  getStatusColor,
  openDetails,
}) => {
  const { t } = useTranslation('transportOrder');
  const [orderBy, setOrderBy] = useState('jobNo');
  const [order, setOrder] = useState('asc');

  const handleSort = (columnKey) => {
    if (orderBy === columnKey) {
      setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      return;
    }
    setOrderBy(columnKey);
    setOrder('asc');
  };

  const sortedJobs = useMemo(() => {
    const column = SORT_COLUMNS[orderBy];
    if (!column) return filteredJobs;

    return [...filteredJobs].sort((a, b) => {
      const result = compareValues(column.getValue(a), column.getValue(b));
      return order === 'asc' ? result : -result;
    });
  }, [filteredJobs, order, orderBy]);

  const renderSortableHeader = (columnKey, align) => {
    const column = SORT_COLUMNS[columnKey];
    const isActive = orderBy === columnKey;

    return (
      <TableCell
        key={columnKey}
        align={align}
        sortDirection={isActive ? order : false}
        sx={{ fontWeight: 'bold' }}
      >
        <TableSortLabel
          active={isActive}
          direction={isActive ? order : 'asc'}
          onClick={() => handleSort(columnKey)}
        >
          {t(column.labelKey)}
        </TableSortLabel>
      </TableCell>
    );
  };

  return (
    <TableContainer
      component={Paper}
      sx={{ borderRadius: 2, height: '100%', overflow: 'auto' }}
    >
      <Table stickyHeader>
        <TableHead>
          <TableRow sx={{ backgroundColor: '#fafafa' }}>
            {renderSortableHeader('jobNo')}
            {renderSortableHeader('vehicle')}
            {renderSortableHeader('route')}
            {renderSortableHeader('shift', 'center')}
            {renderSortableHeader('branches')}
            {renderSortableHeader('progress')}
            {renderSortableHeader('driver')}
            {renderSortableHeader('totalCrates', 'center')}
            {renderSortableHeader('status')}
            <TableCell sx={{ fontWeight: 'bold' }}>
              {t('jobTrack.actions')}
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sortedJobs.map((job, index) => (
            <TableRow key={job.id} hover>
              <TableCell>
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 'medium', color: '#666' }}
                >
                  {index + 1}
                </Typography>
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LocalShippingIcon sx={{ color: '#053E7F' }} />
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                      {job.vehicle}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {job.vehicleType}
                    </Typography>
                  </Box>
                </Box>
              </TableCell>

              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ transform: 'rotate(180deg)' }}>↺</Box>
                  <Box>
                    <Typography variant="subtitle2">{job.route}</Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                      }}
                    >
                      <Typography variant="caption" color="text.secondary">
                        {job.destination}
                      </Typography>
                      <Chip
                        label={job.routeType}
                        size="small"
                        variant="outlined"
                        sx={{
                          ...getRouteTypeColor(job.routeType),
                          fontSize: '0.6rem',
                          height: '16px',
                        }}
                      />
                    </Box>
                  </Box>
                </Box>
              </TableCell>

              <TableCell align="center">
                <Chip
                  label={getScheduleLabel(job.routeScheduleTime)}
                  size="small"
                  sx={{
                    backgroundColor: getScheduleColor(job.routeScheduleTime),
                    color: '#fff',
                    fontWeight: 600,
                    minWidth: 72,
                  }}
                />
              </TableCell>

              <TableCell>
                {(() => {
                  return (
                    <Tooltip
                      title={
                        <Box
                          sx={{
                            p: 1.5,
                            backgroundColor: 'white',
                            borderRadius: 1,
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            minWidth: 200,
                            maxWidth: 300,
                          }}
                        >
                          <Typography
                            variant="subtitle2"
                            sx={{
                              mb: 1,
                              fontWeight: 'bold',
                              color: 'text.primary',
                            }}
                          >
                            {t('jobTrack.branches')} ({job.totalDeliveryPoints})
                          </Typography>
                          {job.deliveryPoints.map((deliveryPoint, idx) => (
                            <Box
                              key={`${deliveryPoint.name}-${idx}`}
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1,
                                mb: 0.5,
                              }}
                            >
                              <Box
                                sx={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: '50%',
                                  backgroundColor: deliveryPoint.orders.every(
                                    (order) => {
                                      const status = (
                                        order?.orderStatus || ''
                                      ).toUpperCase();
                                      return status === 'DELIVERED';
                                    }
                                  )
                                    ? '#006355'
                                    : '#666666',
                                  flexShrink: 0,
                                }}
                              />
                              <Typography
                                variant="body2"
                                sx={{ color: 'text.primary' }}
                              >
                                {deliveryPoint.name} (
                                {deliveryPoint.orders.length} order
                                {deliveryPoint.orders.length !== 1 ? 's' : ''})
                              </Typography>
                            </Box>
                          ))}
                        </Box>
                      }
                      placement="top"
                      arrow
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          cursor: 'pointer',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            backgroundColor: '#f5f5f5',
                            borderRadius: 1,
                            transform: 'translateY(-1px)',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                          },
                        }}
                      >
                        <LocationOnIcon
                          sx={{ color: '#F57C00', fontSize: 16 }}
                        />
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 'medium' }}
                        >
                          {job.totalDeliveryPoints} {t('jobTrack.branches')}
                        </Typography>
                      </Box>
                    </Tooltip>
                  );
                })()}
              </TableCell>

              <TableCell>
                <Box sx={{ width: '100%', maxWidth: 120 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      mb: 0.5,
                    }}
                  >
                    <Typography variant="caption">{job.progress}%</Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={job.progress}
                    sx={{
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: '#e0e0e0',
                      '& .MuiLinearProgress-bar': {
                        backgroundColor:
                          job.progress === 100
                            ? '#4CAF50'
                            : job.status === 'Delayed'
                            ? '#F57C00'
                            : '#1976D2',
                      },
                    }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {job.currentSteps} of {job.totalSteps} orders
                  </Typography>
                </Box>
              </TableCell>

              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Avatar sx={{ width: 24, height: 24, fontSize: 12 }}>
                    {job.driver.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </Avatar>
                  <Typography variant="body2">{job.driver.name}</Typography>
                </Box>
              </TableCell>

              <TableCell align="center">
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {job.totalCrates ?? 0}
                </Typography>
              </TableCell>

              <TableCell>
                <Chip
                  label={formatStatus(job.status)}
                  size="small"
                  sx={{
                    ...getStatusColor(job.status),
                    fontWeight: 600,
                  }}
                />
              </TableCell>

              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Tooltip title="Info">
                    <IconButton size="medium" onClick={() => openDetails(job)}>
                      <VisibilityIcon sx={{ color: '#4A4A4A', fontSize: 20 }} />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Load">
                    <IconButton
                      size="medium"
                      disabled={job.status === 'PENDING'}
                      onClick={() => {
                        try {
                          const ids = sortedJobs
                            .filter((item) => item.status !== 'PENDING')
                            .map((j) => j.id);
                          const jobIndex = ids.findIndex((id) => id === job.id);
                          sessionStorage.setItem(
                            'tms_job_ids',
                            JSON.stringify(ids)
                          );
                          sessionStorage.setItem(
                            'tms_job_index',
                            String(jobIndex)
                          );

                          window.location.href = `/?tab=Job Tracking/load/${job.id}`;
                        } catch {
                          window.location.href = `/?tab=Job Tracking/load/${job.id}`;
                        }
                      }}
                      sx={{
                        color: job.status === 'PENDING' ? '#D3D3D3' : '#4A4A4A',
                        cursor: job.status === 'PENDING' ? 'not-allowed' : 'pointer',

                        ...(job.status === 'PLANNED' && {
                          animation: 'pulseRing 1.5s infinite',
                        }),

                        '@keyframes pulseRing': {
                          '0%': {
                            boxShadow: '0 0 0 0 rgba(0, 255, 102, 0.6)',
                          },
                          '70%': {
                            boxShadow: '0 0 0 12px rgba(0, 255, 102, 0)',
                          },
                          '100%': {
                            boxShadow: '0 0 0 0 rgba(0, 255, 102, 0)',
                          },
                        },
                      }}
                    >
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M13 2.5H3C2.60218 2.5 2.22064 2.65804 1.93934 2.93934C1.65804 3.22064 1.5 3.60218 1.5 4V11C1.5 11.3978 1.65804 11.7794 1.93934 12.0607C2.22064 12.342 2.60218 12.5 3 12.5H13C13.3978 12.5 13.7794 12.342 14.0607 12.0607C14.342 11.7794 14.5 11.3978 14.5 11V4C14.5 3.60218 14.342 3.22064 14.0607 2.93934C13.7794 2.65804 13.3978 2.5 13 2.5ZM13.5 11C13.5 11.1326 13.4473 11.2598 13.3536 11.3536C13.2598 11.4473 13.1326 11.5 13 11.5H3C2.86739 11.5 2.74021 11.4473 2.64645 11.3536C2.55268 11.2598 2.5 11.1326 2.5 11V4C2.5 3.86739 2.55268 3.74021 2.64645 3.64645C2.74021 3.55268 2.86739 3.5 3 3.5H13C13.1326 3.5 13.2598 3.55268 13.3536 3.64645C13.4473 3.74021 13.5 3.86739 13.5 4V11ZM10.5 14C10.5 14.1326 10.4473 14.2598 10.3536 14.3536C10.2598 14.4473 10.1326 14.5 10 14.5H6C5.86739 14.5 5.74021 14.4473 5.64645 14.3536C5.55268 14.2598 5.5 14.1326 5.5 14C5.5 13.8674 5.55268 13.7402 5.64645 13.6464C5.74021 13.5527 5.86739 13.5 6 13.5H10C10.1326 13.5 10.2598 13.5527 10.3536 13.6464C10.4473 13.7402 10.5 13.8674 10.5 14ZM10.2775 7.08375L7.2775 5.08375C7.20218 5.0335 7.11463 5.00464 7.0242 5.00026C6.93376 4.99588 6.84383 5.01614 6.76401 5.05887C6.68418 5.10161 6.61746 5.16521 6.57097 5.24291C6.52447 5.3206 6.49994 5.40946 6.5 5.5V9.5C6.49994 9.59054 6.52447 9.6794 6.57097 9.75709C6.61746 9.83478 6.68418 9.89839 6.76401 9.94113C6.84383 9.98386 6.93376 10.0041 7.0242 9.99974C7.11463 9.99536 7.20218 9.9665 7.2775 9.91625L10.2775 7.91625C10.3461 7.87061 10.4023 7.80873 10.4412 7.73611C10.4801 7.66349 10.5005 7.58238 10.5005 7.5C10.5005 7.41762 10.4801 7.33651 10.4412 7.26389C10.4023 7.19127 10.3461 7.12939 10.2775 7.08375ZM7.5 8.56563V6.4375L9.09875 7.5L7.5 8.56563Z"
                          fill="currentColor"
                        />
                      </svg>
                    </IconButton>
                  </Tooltip>
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default JobStatusTable;
