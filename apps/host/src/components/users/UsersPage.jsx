import React, { useState, useEffect } from 'react';
import { Box, Tabs, Tab, Typography } from '@mui/material';
import TenantUsersPage from './TenantUsersPage';
import AllUsersPage from './AllUsersPage';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import GroupIcon from '@mui/icons-material/Group';
import { getTenantColors } from '@tms/shared';

const UsersPage = ({ userInfo, embedded = false }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [initialRoleFilter, setInitialRoleFilter] = useState('ALL');
  const tenantColors = getTenantColors(userInfo?.email);
  const isSuperAdmin = userInfo?.roles?.some(
    (role) => role?.toLowerCase?.() === 'superadmin'
  );
  const isAdmin = userInfo?.roles?.some((role) =>
    ['admin', 'superadmin'].includes(role?.toLowerCase?.())
  );

  useEffect(() => {
    try {
      const preset = sessionStorage.getItem('tms_users_role_filter');
      if (preset) {
        setInitialRoleFilter(preset);
        sessionStorage.removeItem('tms_users_role_filter');
      }
    } catch {
      // ignore storage errors
    }
  }, []);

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

  const handleTabChange = (_event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Box
      sx={{
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        bgcolor: 'transparent',
      }}
    >
      {isSuperAdmin && (
        <Box
          sx={{
            px: { xs: 1.5, sm: 2 },
            pt: { xs: 1, sm: 1.5 },
            pb: 1,
            flexShrink: 0,
          }}
        >
          <Box
            sx={{
              bgcolor: tenantColors.cardsContainerBackground || '#f4f6f8',
              borderRadius: '12px',
              p: 0.5,
              border: `1px solid ${tenantColors.primary}12`,
            }}
          >
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              variant="scrollable"
              scrollButtons="auto"
              allowScrollButtonsMobile
              sx={{
                minHeight: 40,
                '& .MuiTabs-flexContainer': { gap: 0.5 },
                '& .MuiTab-root': {
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: { xs: '0.8rem', sm: '0.875rem' },
                  minHeight: 36,
                  borderRadius: '10px',
                  px: { xs: 1.5, sm: 2 },
                  color: tenantColors.textMuted || 'text.secondary',
                  gap: 0.75,
                },
                '& .Mui-selected': {
                  color: tenantColors.primary,
                  bgcolor: '#fff',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                },
                '& .MuiTabs-indicator': { display: 'none' },
              }}
            >
              <Tab
                icon={<GroupIcon sx={{ fontSize: 18 }} />}
                iconPosition="start"
                label="Tenant Users"
              />
              <Tab
                icon={<ManageAccountsIcon sx={{ fontSize: 18 }} />}
                iconPosition="start"
                label="All Users"
              />
            </Tabs>
          </Box>
        </Box>
      )}

      <Box sx={{ flex: 1, overflow: 'hidden', minHeight: 0 }}>
        {activeTab === 0 && (
          <TenantUsersPage
            userInfo={userInfo}
            embedded={embedded}
            initialRoleFilter={initialRoleFilter}
          />
        )}
        {activeTab === 1 && isSuperAdmin && (
          <AllUsersPage
            userInfo={userInfo}
            embedded={embedded}
            initialRoleFilter={initialRoleFilter}
          />
        )}
      </Box>
    </Box>
  );
};

export default UsersPage;
