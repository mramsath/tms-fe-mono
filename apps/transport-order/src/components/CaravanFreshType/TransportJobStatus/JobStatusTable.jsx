import React from 'react'
import { TableContainer, Table, TableHead, TableBody, TableRow, TableCell, Paper, Typography, Chip, LinearProgress, IconButton, Avatar, Tooltip,Box } from '@mui/material'
import { LocalShipping as LocalShippingIcon, LocationOn as LocationOnIcon, Visibility as VisibilityIcon } from '@mui/icons-material'

const JobStatusTable = ({ filteredJobs, getRouteTypeColor,formatStatus, getStatusColor ,openDetails}) => {
  return (
    <TableContainer
            component={Paper}
            sx={{ borderRadius: 2, height: '100%', overflow: 'auto' }}
          >
            <Table stickyHeader>
              <TableHead>
                <TableRow sx={{ backgroundColor: '#fafafa' }}>
                  <TableCell sx={{ fontWeight: 'bold' }}>Job No</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Vehicle</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Route</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>
                    Delivery Point
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Progress</TableCell>
                  {/* <TableCell sx={{ fontWeight: 'bold' }}>Current Location</TableCell> */}
                  <TableCell sx={{ fontWeight: 'bold' }}>Driver</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredJobs.map((job, index) => (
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
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        <LocalShippingIcon sx={{ color: '#053E7F' }} />
                        <Box>
                          <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: 'bold' }}
                          >
                            {job.vehicle}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {job.vehicleType}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        <Box sx={{ transform: 'rotate(180deg)' }}>↺</Box>
                        <Box>
                          <Typography variant="subtitle2">
                            {job.route}
                          </Typography>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                            }}
                          >
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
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
                                  Delivery Points ({job.totalDeliveryPoints})
                                </Typography>
                                {job.deliveryPoints.map(
                                  (deliveryPoint, idx) => (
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
                                          backgroundColor:
                                            deliveryPoint.orders.every(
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
                                        {deliveryPoint.orders.length !== 1
                                          ? 's'
                                          : ''}
                                        )
                                      </Typography>
                                    </Box>
                                  )
                                )}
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
                                {job.totalDeliveryPoints} delivery points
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
                          <Typography variant="caption">
                            {job.progress}%
                          </Typography>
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

                    {/* <TableCell>
                     <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                       <LocationOnIcon sx={{ color: '#F57C00', fontSize: 16 }} />
                       <Typography variant="body2">
                         {job.currentLocation}
                       </Typography>
                     </Box>
                   </TableCell> */}

                    <TableCell>
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        <Avatar sx={{ width: 24, height: 24, fontSize: 12 }}>
                          {job.driver.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')}
                        </Avatar>
                        <Typography variant="body2">
                          {job.driver.name}
                        </Typography>
                      </Box>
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
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        {/* Edit Icon - Hidden */}
                        {/* <Tooltip title="Edit">
                        <IconButton size="medium" onClick={() => handleAction('Edit')}>
                          <svg width="20" height="20" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12.2129 1.86328H12.1855C11.9395 1.61719 11.5293 1.61719 11.2832 1.86328L10.4629 2.65625L11.748 3.94141L12.541 3.12109C12.7871 2.875 12.7871 2.46484 12.541 2.19141L12.2129 1.86328ZM5.86914 7.27734C5.78711 7.33203 5.73242 7.44141 5.70508 7.55078L5.24023 9.13672L6.85352 8.69922C6.96289 8.67188 7.04492 8.61719 7.12695 8.53516L10.8184 4.84375L9.56055 3.58594L5.86914 7.27734ZM10.3535 0.933594C11.1191 0.167969 12.3496 0.167969 13.1152 0.933594L13.4707 1.28906C14.2363 2.05469 14.2363 3.28516 13.4707 4.05078L8.05664 9.46484C7.83789 9.68359 7.53711 9.84766 7.20898 9.95703L4.47461 10.7227C4.25586 10.8047 4.00977 10.75 3.8457 10.5586C3.6543 10.3945 3.59961 10.1484 3.6543 9.92969L4.44727 7.19531C4.5293 6.86719 4.7207 6.56641 4.93945 6.34766L10.3535 0.933594ZM2.56055 2H5.62305C5.97852 2 6.2793 2.30078 6.2793 2.65625C6.2793 3.03906 5.97852 3.3125 5.62305 3.3125H2.56055C1.93164 3.3125 1.4668 3.80469 1.4668 4.40625V11.8438C1.4668 12.4727 1.93164 12.9375 2.56055 12.9375H9.99805C10.5996 12.9375 11.0918 12.4727 11.0918 11.8438V8.78125C11.0918 8.42578 11.3652 8.125 11.748 8.125C12.1035 8.125 12.4043 8.42578 12.4043 8.78125V11.8438C12.4043 13.1836 11.3105 14.25 9.99805 14.25H2.56055C1.2207 14.25 0.154297 13.1836 0.154297 11.8438V4.40625C0.154297 3.09375 1.2207 2 2.56055 2Z" fill="#4A4A4A" fillOpacity="0.7"/>
                          </svg>
                        </IconButton>
                      </Tooltip> */}

                        {/* Info Icon */}
                        <Tooltip title="Info">
                          <IconButton
                            size="medium"
                            onClick={() => openDetails(job)}
                          >
                            <VisibilityIcon sx={{ color: '#4A4A4A', fontSize: 20 }} />
                          </IconButton>
                        </Tooltip>

                        {/* Load Icon */}
                        <Tooltip title="Load">
                          <IconButton
                            size="medium"
                            onClick={() => {
                              try {
                                // Persist the current ordered job ids and selected index for Load screen navigation
                                const ids = filteredJobs.map((j) => j.id);
                                const index = ids.findIndex(
                                  (id) => id === job.id
                                );
                                sessionStorage.setItem(
                                  'tms_job_ids',
                                  JSON.stringify(ids)
                                );
                                sessionStorage.setItem(
                                  'tms_job_index',
                                  String(index)
                                );

                                // Always use tab-based navigation when in host application context
                                window.location.href = `/?tab=Job Tracking/load/${job.id}`;
                              } catch {
                                // Fallback to tab-based navigation
                                window.location.href = `/?tab=Job Tracking/load/${job.id}`;
                              }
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
                                fill="#4A4A4A"
                              />
                            </svg>
                          </IconButton>
                        </Tooltip>

                        {/* Three-dot menu - commented out */}
                        {/* <IconButton
                        size="small"
                        onClick={(event) => handleMenuClick(event, job)}
                        title="Actions"
                      >
                        <MoreVertIcon />
                      </IconButton> */}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
  )
}

export default JobStatusTable