import React from 'react';
import { Box, Avatar, Typography } from '@mui/material';

const UserProfile = ({ user }) => {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', ml: 2 }}>
      <Avatar alt={user.name || user.email} src={user.avatar || 'https://via.placeholder.com/150'} sx={{ mr: 2 }} />
      <Box>
        <Typography variant="h6">{user.name || 'no name'}</Typography>
        <Typography variant="body2" color="textSecondary">{user.email}</Typography>
      </Box>
    </Box>
  );
};

export default UserProfile;