import React, { useState } from 'react';
import {
  Box,
  Tabs,
  Tab,
  Paper,
  Typography,
  Container,
  useTheme,
} from '@mui/material';
import TenantUsersPage from './TenantUsersPage';
import AllUsersPage from './AllUsersPage';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import GroupIcon from '@mui/icons-material/Group';
import { getTenantColors } from '@tms/shared';

const UsersPage = ({ userInfo }) => {
  const [activeTab, setActiveTab] = useState(0);
  const theme = useTheme();
  const tenantColors = getTenantColors(userInfo?.email);
  const isSuperAdmin = userInfo?.roles?.some(
    (role) => role?.toLowerCase?.() === 'superadmin'
  );
  const isAdmin = userInfo?.roles?.some((role) =>
    ['admin', 'superadmin'].includes(role?.toLowerCase?.())
  );

  // Only show for admin users
  if (!isAdmin) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '80vh',
        }}
      >
        <Typography variant="h5" color="text.secondary">
          Unauthorized Access
        </Typography>
      </Box>
    );
  }

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Box
      sx={{
        bgcolor: tenantColors.background,
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {isSuperAdmin && (
        <Box
          sx={{
            bgcolor: tenantColors.cardBackground,
            borderBottom: `1px solid ${tenantColors.borderColor}`,
            px: { xs: 2, sm: 3, md: 4 },
            pt: { xs: 1.5, sm: 2, md: 2 },
            pb: { xs: 1, sm: 1.5, md: 1.5 },
            flexShrink: 0, // Prevent tabs from shrinking
          }}
        >
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            sx={{
              '& .MuiTabs-indicator': {
                height: 3,
                borderRadius: '3px 3px 0 0',
                bgcolor: tenantColors.primary,
              },
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                fontSize: { xs: '0.8rem', sm: '0.9rem', md: '0.95rem' },
                minWidth: { xs: 100, sm: 110, md: 120 },
                px: { xs: 1, sm: 1.5, md: 2 },
                py: { xs: 1, sm: 1.25, md: 1.5 },
                color: tenantColors.textMuted,
                '&.Mui-selected': {
                  color: tenantColors.primary,
                },
              },
            }}
          >
            <Tab
              icon={<GroupIcon sx={{ fontSize: { xs: 18, sm: 19, md: 20 } }} />}
              iconPosition="start"
              label="Tenant Users"
            />
            <Tab
              icon={
                <ManageAccountsIcon
                  sx={{ fontSize: { xs: 18, sm: 19, md: 20 } }}
                />
              }
              iconPosition="start"
              label="All Users"
            />
          </Tabs>
        </Box>
      )}

      <Box sx={{ mt: 0, flex: 1, overflow: 'hidden' }}>
        {activeTab === 0 && <TenantUsersPage userInfo={userInfo} />}
        {activeTab === 1 && isSuperAdmin && (
          <AllUsersPage userInfo={userInfo} />
        )}
      </Box>
    </Box>
  );
};

export default UsersPage;
