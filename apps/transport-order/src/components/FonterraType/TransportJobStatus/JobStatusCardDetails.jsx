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
    <Box overflow={'auto'} height={'100%'}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
          gap: 2,
        }}
      >
        {filteredJobs.slice(0, 10).map((job) => (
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
    </Box>
  );
};

export default JobStatusCardDetails;
