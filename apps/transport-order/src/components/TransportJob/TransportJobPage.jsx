import React from 'react';
import TransportJobCard from './TransportJobCard';
import { Box } from '@mui/material';

const TransportJobPage = ({ jobs, drivers, vehicles }) => {

    const dummyData = [
        {
            id: 'JOB12345',
            driverName: 'John Doe',
            vehicleNumber: 'AB-1234',
            startDateTime: '2025-04-02 10:15',
            status: 'In Progress',
        },
        {
            id: 'JOB67890',
            driverName: 'Jane Smith',
            vehicleNumber: 'CD-5678',
            startDateTime: '2025-04-03 14:30',
            status: 'Pending',
        },
        {
            id: 'JOB11223',
            driverName: 'Mike Johnson',
            vehicleNumber: 'EF-9012',
            startDateTime: '2025-04-01 08:00',
            status: 'Completed',
        },
    ];

  return (
    <Box sx={{ display: 'flex', gap: '16px', flexWrap: 'wrap', padding: { xs: 2, md: 0 }, bgcolor: '#F7F7F7', overflowY: 'auto', height: { xs: '60vh', md: '70vh' } }}>
      {dummyData.length === 0 ? (
        <Box sx={{ 
          width: "100%", 
          display: "flex", 
          justifyContent: "center", 
          alignItems: "center",
          color: "#666",
          fontSize: "1.1rem"
        }}>
          No jobs found
        </Box>
      ) : (
        dummyData.map((item, index) => (
          <TransportJobCard
            key={index}
            jobId={item.id}
            driverName={item.driverName}
            vehicleNumber={item.vehicleNumber}
            startDateTime={item.startDateTime}
            status={item.status}
          />
        ))
      )}
    </Box>
  );
};

export default TransportJobPage;