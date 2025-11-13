import React from 'react';
import { Box, Typography, useMediaQuery } from '@mui/material';
import { ThreeDotMenu } from '@tms/shared';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

const PackageTypeCard = ({ packageType, onDelete, onUpdate }) => {
  const { packageTypeId, name, description, createdAt } = packageType;

  // Responsive width logic (reuse from CategoryCard)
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
    {
      label: 'Update',
      action: () => onUpdate(packageType),
      icon: <EditIcon fontSize="small" />,
    },
    {
      label: 'Delete',
      action: () => onDelete(packageTypeId),
      icon: <DeleteIcon fontSize="small" />,
    },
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
      {/* ID */}
      <Box>
        <Typography
          variant="body2"
          sx={{ fontWeight: 400, color: '#4A4A4A', fontSize: '12px' }}
        >
          Package Type ID
        </Typography>
        <Typography
          variant="body1"
          sx={{ fontWeight: 600, color: '#276CB9', fontSize: '12px' }}
        >
          {packageTypeId}
        </Typography>
      </Box>
      {/* Name */}
      <Box>
        <Typography
          variant="body2"
          sx={{ fontWeight: 400, color: '#4A4A4A', fontSize: '12px' }}
        >
          Name
        </Typography>
        <Typography
          variant="body1"
          sx={{ fontWeight: 600, color: '#1F1E1E', fontSize: '12px' }}
        >
          {name}
        </Typography>
      </Box>
      {/* Description */}
      <Box>
        <Typography
          variant="body2"
          sx={{ fontWeight: 400, color: '#4A4A4A', fontSize: '12px' }}
        >
          Description
        </Typography>
        <Typography
          variant="body1"
          sx={{ fontWeight: 600, color: '#1F1E1E', fontSize: '12px' }}
        >
          {description}
        </Typography>
      </Box>
      <Box display={'flex'} justifyContent={'space-between'} alignItems={'end'}>
        {/* Created At */}
        <Box>
          <Typography
            variant="body2"
            sx={{ fontWeight: 400, color: '#4A4A4A', fontSize: '12px' }}
          >
            Created At
          </Typography>
          <Typography
            variant="body1"
            sx={{ fontWeight: 600, color: '#1F1E1E', fontSize: '12px' }}
          >
            {createdAt ? new Date(createdAt).toLocaleString() : '-'}
          </Typography>
        </Box>
        <ThreeDotMenu options={menuOptions} />
      </Box>
    </Box>
  );
};

export default PackageTypeCard;
