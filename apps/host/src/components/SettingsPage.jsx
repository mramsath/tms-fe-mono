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
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import NotificationsIcon from '@mui/icons-material/Notifications';
import LanguageIcon from '@mui/icons-material/Language';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import { blue, grey } from '@mui/material/colors';
import { useTheme } from '@tms/shared';

const SettingsPage = () => {
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: true,
  });
  const [showSuccess, setShowSuccess] = useState(false);
  const { t } = useTranslation();
  const { darkMode, toggleDarkMode } = useTheme();

  const handleNotificationChange = (key) => (e) => {
    setNotifications((prev) => ({ ...prev, [key]: e.target.checked }));
    setShowSuccess(true);
  };

  const handleDarkModeChange = (e) => {
    toggleDarkMode();
    setShowSuccess(true);
  };

  const renderNotificationsSection = () => (
    <Card
      elevation={0}
      sx={{ borderRadius: 3, border: `1px solid ${grey[200]}` }}
    >
      <CardContent sx={{ p: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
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
                <NotificationsIcon color="primary" />
              </ListItemIcon>
              <ListItemText primary={item.label} secondary={item.description} />
              <ListItemSecondaryAction>
                <Switch
                  checked={notifications[item.key]}
                  onChange={handleNotificationChange(item.key)}
                  color="primary"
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
      <Card
        elevation={0}
        sx={{ borderRadius: 3, border: `1px solid ${grey[200]}` }}
      >
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
            App Preferences
          </Typography>
          <List>
            <ListItem sx={{ px: 0 }}>
              <ListItemIcon>
                <DarkModeIcon color="primary" />
              </ListItemIcon>
              <ListItemText
                primary="Dark Mode"
                secondary="Switch to dark theme"
              />
              <ListItemSecondaryAction>
                <Switch
                  checked={darkMode}
                  onChange={handleDarkModeChange}
                  color="primary"
                />
              </ListItemSecondaryAction>
            </ListItem>
          </List>
        </CardContent>
      </Card>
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
            background: `linear-gradient(135deg, ${blue[600]} 0%, ${blue[100]} 100%)`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Settings
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Customize your notifications and preferences
        </Typography>
      </Box>

      {renderNotificationsSection()}
      <Box sx={{ mt: 4 }}>{renderPreferencesSection()}</Box>
    </Box>
  );
};

export default SettingsPage;
