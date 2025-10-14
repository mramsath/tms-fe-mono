import React from 'react';
import { BottomNavigation, BottomNavigationAction, Paper } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu'; // Slider icon
import NotificationsIcon from '@mui/icons-material/Notifications';
import MessageIcon from '@mui/icons-material/Message';
import PersonIcon from '@mui/icons-material/PersonOutline';

const BottomBar = ({ toggleSidebar }) => {
    return (
        <Paper
            sx={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                zIndex: 1000,
            }}
            elevation={3}
        >
            <BottomNavigation>
                <BottomNavigationAction
                    label="Menu"
                    icon={<MenuIcon />}
                    onClick={toggleSidebar} // Toggle Sidebar visibility
                />
                <BottomNavigationAction label="Notifications" icon={<NotificationsIcon />} sx={{ display: 'none' }} />
                <BottomNavigationAction label="Messages" icon={<MessageIcon />} sx={{ display: 'none' }} />
                <BottomNavigationAction label="Profile" icon={<PersonIcon />} />
            </BottomNavigation>
        </Paper>
    );
};

export default BottomBar;