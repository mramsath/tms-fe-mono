import React, { useState } from 'react';
import { Box } from '@mui/material';
import { OpenFormButton } from '@tms/shared';
import UserForm from './UserForm';

const UserPage = () => {
  const [showForm, setShowForm] = useState(false);

  // Dummy fetchUsers function, replace with your actual fetch logic
  const fetchUsers = () => {
    // Fetch user list here
  };

  const handleAddTenant = () => setShowForm(true);

  const handleCancel = () => setShowForm(false);

  const handleSaveComplete = () => {
    setShowForm(false);
    fetchUsers();
  };

  return (
    <Box p={2} sx={{ position: 'relative', minHeight: '80vh' }}>
      {/* Top bar with Add Tenant button on the right */}
      <Box display="flex" justifyContent="flex-end" alignItems="center" mb={2}>
        <OpenFormButton label="Add Tenant" onClick={handleAddTenant} />
      </Box>

      {/* Show the form if requested */}
      {showForm && (
        <UserForm onSaveComplete={handleSaveComplete} onCancel={handleCancel} />
      )}

      {/* Render your user list here */}
      {/* {!showForm && <UserList ... />} */}
    </Box>
  );
};

export default UserPage;
