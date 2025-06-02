import { Tabs, Tab, Box } from '@mui/material';

// Reusable Circle Component
const TabCircle = ({ number, isSelected }) => (
    <Box
        sx={{
            width: 24,
            height: 24,
            borderRadius: '50%',
            backgroundColor: isSelected ? 'primary.main' : '#ffffff',
            border: isSelected ? 'none' : '2px solid #E0E0E0',
            color: isSelected ? '#FFFFFF' : '#637381',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '14px',
            fontWeight: 'bold',
        }}
    >
        {number}
    </Box>
);

// Reusable Tabs Component
const CustomTabs = ({ tabs, value, onChange, sx }) => {
    return (
        <Tabs
            value={value}
            onChange={onChange}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
                '& .MuiTab-root': {
                    border: '1px solid transparent',
                    //borderRadius: '2px 2px 0 0',
                    marginRight: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    textTransform: 'none',
                    transition: 'background-color 0.3s, color 0.3s', // Smooth transition for hover effect
                    '&:hover': {
                        backgroundColor: '#F5F5F5', // Light gray background on hover
                        color: '#1976d2', // Blue text color on hover
                    },
                },
                '& .Mui-selected': {
                    border: '2px solid #1976d2',
                    borderBottom: 'none',
                    backgroundColor: '#E3F2FD',
                },
                ...sx, // Allow custom styles to be passed

                borderBottom: '1px solid #E0E0E0',
            }}
        >
            {tabs.map((tab, index) => (
                <Tab
                    key={index}
                    label={
                        <Box
                            display="flex"
                            alignItems="center"
                            gap={1}
                            sx={{
                                color: '#637381',
                            }}
                        >
                            <TabCircle number={index + 1} isSelected={value === index} />
                            {tab.label}
                        </Box>
                    }
                />
            ))}
        </Tabs>
    );
};

export default CustomTabs;