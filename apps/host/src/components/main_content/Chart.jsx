import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import { Line, Bar, Pie, Doughnut } from 'react-chartjs-2';
import { getTenantColors } from '@tms/shared';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Chart = ({ title, data, type = 'line', userEmail }) => {
  const tenantColors = getTenantColors(userEmail);
  const labelColor = tenantColors.primaryDark || tenantColors.primary || tenantColors.textPrimary;
  // Default options for charts
  const getOptions = () => {
    const baseOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
        },
        title: {
          display: false,
        },
      },
    };

    // Pie/Doughnut charts don't need scales
    if (type === 'pie' || type === 'doughnut') {
      return baseOptions;
    }

    return {
      ...baseOptions,
      scales: {
        y: {
          beginAtZero: true,
        },
      },
    };
  };

  // Render the appropriate chart based on type
  const renderChart = () => {
    const options = getOptions();
    
    if (type === 'line') {
      return <Line data={data} options={options} />;
    } else if (type === 'bar') {
      return <Bar data={data} options={options} />;
    } else if (type === 'pie') {
      return <Pie data={data} options={options} />;
    } else if (type === 'doughnut') {
      return <Doughnut data={data} options={options} />;
    }
    return null;
  };

  return (
    <Paper 
      elevation={1} 
      sx={{ 
        p: { xs: 0.75, sm: 1 },
        height: '100%',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        borderRadius: '6px',
      boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
      overflow: 'hidden'
    }}
    >
      <Typography
        variant="subtitle2"
        sx={{
          mb: 0.75,
          fontWeight: 700,
          fontSize: '0.75rem',
          color: labelColor,
        }}
      >
        {title}
      </Typography>
      <Box sx={{ height: { xs: 150, sm: 180 }, width: '100%', maxWidth: '100%', boxSizing: 'border-box' }}>
        {renderChart()}
      </Box>
    </Paper>
  );
};

export default Chart;
