import React from 'react';
import { Box } from '@mui/material';
import JobStatusCard from './JobStatusCard';

const JobStatusCardDetails = ({
  filteredJobs,
  getRouteTypeColor,
  formatStatus,
  getStatusColor,
  openDetails,
}) => {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
        gap: 2,
        // height: '100%',
        overflow: 'auto',
      }}
    >
      {filteredJobs.map((job) => (
        <JobStatusCard
          job={job}
          getRouteTypeColor={getRouteTypeColor}
          formatStatus={formatStatus}
          getStatusColor={getStatusColor}
          openDetails={openDetails}
          filteredJobs={filteredJobs}
        />
      ))}
    </Box>
  );
};

export default JobStatusCardDetails;
