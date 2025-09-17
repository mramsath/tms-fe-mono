import React from 'react';
import { Box, Typography, useMediaQuery } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { ThreeDotMenu } from '@tms/shared';

const RouteCard = ({ route, onDelete, onUpdate }) => {
  const { id, routeName, name, description, createdAt } = route;

  const isSmallScreen = useMediaQuery('(max-width: 616px)');
  const isMediumScreen = useMediaQuery('(max-width: 1050px)');
  const isLargeScreen = useMediaQuery('(max-width: 1320px)');
  const isExtraLargeScreen = useMediaQuery('(max-width: 1580px)');

  const getWidth = () => {
    if (isSmallScreen) return '100%';
    if (isMediumScreen) return '48.7%';
    if (isLargeScreen) return '31.8%';
    if (isExtraLargeScreen) return '23.8%';
    return '19%';
  };

  const menuOptions = [
    { label: 'Update', action: () => onUpdate(route), icon: <EditIcon fontSize="small" /> },
    { label: 'Delete', action: () => onDelete(id), icon: <DeleteIcon fontSize="small" /> },
  ];

  return (
    <Box
      sx={{
        width: getWidth(),
        maxHeight: '200px',
        borderRadius: '8px',
        backgroundColor: '#FFFFFF',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        fontFamily: 'Lato, sans-serif',
        gap: '8px',
      }}
    >
      <Box sx={{ width: 'fit-content', height: 'fit-content' }}>
        <Typography variant="body2" sx={{ fontWeight: '400', color: '#4A4A4A', fontSize: '12px' }}>
          Route ID
        </Typography>
        <Typography variant="body1" sx={{ fontWeight: '500', color: '#276CB9', fontSize: '12px' }}>
          {id}
        </Typography>
      </Box>

      <Box sx={{ width: 'fit-content', height: 'fit-content' }}>
        <Typography variant="body2" sx={{ fontWeight: '400', color: '#4A4A4A', fontSize: '12px' }}>
          Name
        </Typography>
        <Typography variant="body1" sx={{ fontWeight: '500', color: '#1F1E1E', fontSize: '12px' }}>
          {routeName || name}
        </Typography>
      </Box>

      {description && (
        <Box sx={{ width: 'fit-content', height: '100%' }}>
          <Typography variant="body2" sx={{ fontWeight: '400', color: '#4A4A4A', fontSize: '12px' }}>
            Description
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: '500', color: '#1F1E1E', fontSize: '12px' }}>
            {description}
          </Typography>
        </Box>
      )}

      <Box display={'flex'} justifyContent={'space-between'} alignItems={'end'}>
        <Box sx={{ width: 'fit-content', height: 'fit-content' }}>
          <Typography variant="body2" sx={{ fontWeight: '400', color: '#4A4A4A', fontSize: '12px' }}>
            Created At
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: '500', color: '#1F1E1E', fontSize: '12px' }}>
            {createdAt ? new Date(createdAt).toLocaleString() : '-'}
          </Typography>
        </Box>
        <ThreeDotMenu options={menuOptions} />
      </Box>
    </Box>
  );
};

export default RouteCard;


