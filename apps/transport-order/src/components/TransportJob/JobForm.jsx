import { Box, Button, useMediaQuery, useTheme } from '@mui/material';
import VehicleSuggestionComponent from './VehicleSuggestionComponent';
import DriverSuggestionComponent from './DriverSuggestionComponent';
import DeliveryOrderListComponent from './DeliveryOrderListComponent';
import TransportOrderAllTabs from '../TransportOrderAllTabs';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { createTransportJob } from '../../services/TransportJobService'; // Import the service
import { useState } from 'react';
import { ActionButtons, GenericHeader, MapComponent, SnackbarComponent } from '@tms/shared';



export const validationSchema = Yup.object({
    // jobName: Yup.string().required('Job name is required'),
    selectedDriver: Yup.string().required('Driver is required'),
    startDateTime: Yup.date().required('Start date and time are required'),
});

const JobForm = ({ selectedOrders, vehicles, drivers }) => {
    const [isEditingJobName, setIsEditingJobName] = useState(false);
    const [showTransportOrderTabs, setShowTransportOrderTabs] = useState(false);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success',
    });


    const [locations, setLocations] = useState([
        { id: 1, lat: 53.3331, lng: -6.2489, address: 'Location 1' },
        { id: 2, lat: 53.3244, lng: -6.2297, address: 'Location 2' },
    ]);

    const [selectedLocation, setSelectedLocation] = useState(null);

    const handleLocationSelect = (location) => {
        console.log('Selected Location:', location);
        setSelectedLocation(location);
    };

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));

    const formik = useFormik({
        initialValues: {
            jobName: '',
            driverId: 0,
            vehicleId: 0,
            selectedDeliveryOrders: [],
            startDateTime: new Date().toISOString().slice(0, 16),
            jobStatus: 'PENDING',
            createdBy: 'system',
            updatedBy: 'system',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        validationSchema,
        onSubmit: async (values) => {
            try {
                console.log('Form values:', values);
                const response = await createTransportJob(values); // Call the service
                // console.log('Transport job created successfully:', response);
                // alert('Transport job created successfully!');
                setSnackbar({
                    open: true,
                    message: 'Transport Job created successfully!',
                    severity: 'success',
                });
            } catch (error) {
                // console.error('Error creating transport job:', error);
                // alert('Failed to create transport job. Please try again.');
                setSnackbar({
                    open: true,
                    message: 'Error creating transport job. Please try again.',
                    severity: 'error',
                });
            }
        },
    });

    if (showTransportOrderTabs) {
        return <TransportOrderAllTabs />;
    }

    return (
        <Box
            display={'flex'}
            flexDirection="column"
            gap={2}
            padding={2}
            sx={{ width: '100%', height: isMobile ? '82vh' : '87vh', backgroundColor: '#ffffff' }}
            overflow={'auto'}
        >
            <GenericHeader
                title="Job Name"
                isEditing={isEditingJobName}
                setIsEditing={setIsEditingJobName}
                formik={formik}
                fieldName="jobName"
                placeholder="Click here to add Job name"
                onBackClick={() => setShowTransportOrderTabs(true)}
                additionalInfo={[
                    { text: 'Volume: 800kg' },
                    { text: 'Total Qty: 10' },
                ]}
                dateTime={{ date: '2025-01-20', time: '09:30 AM' }}
            />

            <Box display={'flex'} flexDirection={isMobile ? 'column' : 'row'} gap={2} flex={1}>
                <DeliveryOrderListComponent selectedOrders={selectedOrders} formik={formik} />
                <Box
                    display={'flex'}
                    flexDirection="column"
                    gap={2}
                    sx={{ flex: 1 }}
                >
                    <Box display={'flex'} flexDirection={isMobile || isTablet ? 'column' : 'row'} gap={2} sx={{ flex: 1 }}>
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 2,
                                flex: 1,
                                maxHeight: 'auto',
                            }}
                        >
                            <VehicleSuggestionComponent vehicles={vehicles} formik={formik} />
                            <DriverSuggestionComponent drivers={drivers} formik={formik} />
                        </Box>
                        <MapComponent
                            locations={locations}
                            setLocations={setLocations}
                            selectedLocation={selectedLocation}
                            setSelectedLocation={setSelectedLocation}
                            onLocationSelect={handleLocationSelect}
                        />
                    </Box>

                    <ActionButtons
                        onCancel={() => setShowTransportOrderTabs(true)}
                        onClear={() => formik.resetForm()}
                        onSave={formik.handleSubmit}
                    />
                </Box>
            </Box>

            <SnackbarComponent
                open={snackbar.open}
                handleClose={() => setSnackbar({ ...snackbar, open: false })}
                message={snackbar.message}
                severity={snackbar.severity}
            />
        </Box>
    );
};

export default JobForm;