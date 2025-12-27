import React, { useState } from 'react';
import { Box, Tabs, Tab } from '@mui/material';
import TenantUsersPage from './TenantUsersPage';
import AllUsersPage from './AllUsersPage';

const UsersPage = ({ userInfo }) => {
  const [activeTab, setActiveTab] = useState(0);
  const isSuperAdmin = userInfo?.roles?.some((role) => 
    role?.toLowerCase?.() === 'superadmin'
  );
  const isAdmin = userInfo?.roles?.some((role) => 
    ['admin', 'superadmin'].includes(role?.toLowerCase?.())
  );

  // Only show for admin users
  if (!isAdmin) {
    return <div>Unauthorized Access</div>;
  }

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Box p={2} sx={{ position: 'relative', minHeight: '80vh' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab label="Tenant Users" />
          {isSuperAdmin && <Tab label="All Users" />}
        </Tabs>
      </Box>

      {activeTab === 0 && (
        <TenantUsersPage userInfo={userInfo} />
      )}
      {activeTab === 1 && isSuperAdmin && (
        <AllUsersPage userInfo={userInfo} />
      )}
    </Box>
  );
};

export default UsersPage;

