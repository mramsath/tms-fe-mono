import React, { useState } from 'react';
import {
  Typography,
  Box,
  Card,
  CardContent,
  Alert,
  Snackbar,
  Paper,
  Stack,
  Switch,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  useTheme,
  Tabs,
  Tab,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import NotificationsIcon from '@mui/icons-material/Notifications';
import LanguageIcon from '@mui/icons-material/Language';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import SettingsIcon from '@mui/icons-material/Settings';
import { blue, grey } from '@mui/material/colors';
import { useTheme as useAppTheme, getTenantColors } from '@tms/shared';
import ParameterPage from './ParameterPage';

const SettingsPage = ({ userInfo }) => {
  const [tabValue, setTabValue] = useState(0);
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: true,
  });
  const [showSuccess, setShowSuccess] = useState(false);
  const { t } = useTranslation();
  const { darkMode, toggleDarkMode } = useAppTheme();
  
  const theme = useTheme();
  const tenantColors = getTenantColors(userInfo?.tenantId);

  const handleNotificationChange = (key) => (e) => {
    setNotifications((prev) => ({ ...prev, [key]: e.target.checked }));
    setShowSuccess(true);
  };

  const handleDarkModeChange = (e) => {
    toggleDarkMode();
    setShowSuccess(true);
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const renderNotificationsSection = () => (
    <Card
      elevation={0}
      sx={{ borderRadius: 3, border: `1px solid ${tenantColors.borderColor || grey[200]}` }}
    >
      <CardContent sx={{ p: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: tenantColors.textPrimary }}>
          Notification Preferences
        </Typography>
        <List>
          {[
            {
              key: 'email',
              label: 'Email Notifications',
              description: 'Receive updates via email',
            },
            {
              key: 'push',
              label: 'Push Notifications',
              description: 'Get instant notifications',
            },
            {
              key: 'sms',
              label: 'SMS Notifications',
              description: 'Receive SMS alerts',
            },
          ].map((item) => (
            <ListItem key={item.key} sx={{ px: 0 }}>
              <ListItemIcon>
                <NotificationsIcon sx={{ color: tenantColors.primary || 'primary.main' }} />
              </ListItemIcon>
              <ListItemText 
                primary={item.label} 
                secondary={item.description}
                primaryTypographyProps={{ color: tenantColors.textPrimary }}
                secondaryTypographyProps={{ color: tenantColors.textSecondary }}
              />
              <ListItemSecondaryAction>
                <Switch
                  checked={notifications[item.key]}
                  onChange={handleNotificationChange(item.key)}
                  sx={{
                    '& .MuiSwitch-switchBase.Mui-checked': {
                      color: tenantColors.primary,
                      '&:hover': {
                        backgroundColor: tenantColors.hover,
                      },
                    },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                      backgroundColor: tenantColors.primary,
                    },
                  }}
                />
              </ListItemSecondaryAction>
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );

  const renderPreferencesSection = () => (
    <Stack spacing={4}>
      {/* <Card
        elevation={0}
        sx={{ borderRadius: 3, border: `1px solid ${tenantColors.borderColor || grey[200]}` }}
      > */}
        {/* <CardContent sx={{ p: 4 }}> */}
          {/* <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: tenantColors.textPrimary }}>
            App Preferences
          </Typography>
          <List>
            <ListItem sx={{ px: 0 }}>
              <ListItemIcon>
                <DarkModeIcon sx={{ color: tenantColors.primary || 'primary.main' }} />
              </ListItemIcon>
              <ListItemText
                primary="Dark Mode"
                secondary="Switch to dark theme"
                primaryTypographyProps={{ color: tenantColors.textPrimary }}
                secondaryTypographyProps={{ color: tenantColors.textSecondary }}
              />
              <ListItemSecondaryAction>
                <Switch
                  checked={darkMode}
                  onChange={handleDarkModeChange}
                  sx={{
                    '& .MuiSwitch-switchBase.Mui-checked': {
                      color: tenantColors.primary,
                      '&:hover': {
                        backgroundColor: tenantColors.hover,
                      },
                    },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                      backgroundColor: tenantColors.primary,
                    },
                  }}
                />
              </ListItemSecondaryAction>
            </ListItem>
          </List> */}
        {/* </CardContent> */}
      {/* </Card> */}
    </Stack>
  );

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: '900px', mx: 'auto' }}>
      <Snackbar
        open={showSuccess}
        autoHideDuration={2000}
        onClose={() => setShowSuccess(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert severity="success" sx={{ width: '100%' }}>
          Settings updated!
        </Alert>
      </Snackbar>
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h3"
          sx={{
            fontWeight: 800,
            mb: 1,
            background: `linear-gradient(135deg, ${tenantColors.primary || blue[600]} 0%, ${tenantColors.primaryLight || blue[100]} 100%)`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Settings
        </Typography>
        <Typography variant="body1" sx={{ color: tenantColors.textSecondary || 'text.secondary' }}>
          Customize your notifications and preferences
        </Typography>
      </Box>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="settings tabs">
          <Tab icon={<NotificationsIcon />} iconPosition="start" label="Notifications" />
          <Tab icon={<SettingsIcon />} iconPosition="start" label="Configurations" />
        </Tabs>
      </Box>

      {tabValue === 0 && (
        <Box>
          {renderNotificationsSection()}
          <Box sx={{ mt: 4 }}>{renderPreferencesSection()}</Box>
        </Box>
      )}

      {tabValue === 1 && (
        <Box>
           <ParameterPage />
        </Box>
      )}

    </Box>
  );
};

export default SettingsPage;
