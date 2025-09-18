import React from 'react';
import { Box, Avatar, Typography } from '@mui/material';

const UserProfile = ({ user }) => {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', ml: 2 }}>
      <Avatar
        alt={user.name || user.email}
        src={user.avatar || undefined}
        sx={{ mr: 2, color: '#1e3a8a' }}
      >
        {(user.name || user.email || '?')
          .toString()
          .trim()
          .charAt(0)
          .toUpperCase()}
      </Avatar>
      <Box>
        <Typography variant="h6">{user.name || 'no name'}</Typography>
        <Typography variant="body2" color="textSecondary">
          {user.email}
        </Typography>
      </Box>
    </Box>
  );
};

export default UserProfile;
