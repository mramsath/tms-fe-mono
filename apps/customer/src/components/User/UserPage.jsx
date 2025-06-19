import React, { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { OpenFormButton } from '@tms/shared';
import UserForm from './UserForm';
import UserTable from './UserTable';
import { getAllUsers } from '../../services/UserService';

const UserPage = () => {
  const [showForm, setShowForm] = useState(false);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await getAllUsers();
      setUsers(data?.data || []);
    } catch (error) {
      setUsers([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddTenant = () => setShowForm(true);
  const handleCancel = () => setShowForm(false);
  const handleSaveComplete = () => {
    setShowForm(false);
    fetchUsers();
  };

  return (
    <Box p={2} sx={{ position: 'relative', minHeight: '80vh' }}>
      <Box display="flex" justifyContent="flex-end" alignItems="center" mb={2}>
        <OpenFormButton label="Add Tenant" onClick={handleAddTenant} />
      </Box>
      {showForm ? (
        <UserForm onSaveComplete={handleSaveComplete} onCancel={handleCancel} />
      ) : (
        <UserTable users={users} loading={loading} />
      )}
    </Box>
  );
};

export default UserPage;
