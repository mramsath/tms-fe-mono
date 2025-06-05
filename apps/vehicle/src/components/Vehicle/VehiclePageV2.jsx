import { useState, useEffect } from 'react';
import { Box, Button, Typography, useMediaQuery } from '@mui/material';

import VehicleCard from './VehicleCard';
import VehicleForm from './VehicleFormV2';
import { useTranslation } from 'react-i18next';
import { getAllVehicles, deleteVehicle, updateVehicle, getAllWialonVehicles } from '../../services/VehicleService';
import AddIcon from '@mui/icons-material/Add';
import { AutocompleteField, ConfirmationDialog, GenericSearch, OpenFormButton, PaginationComponent, SnackbarComponent, StatusDropdown, StatusIndicators } from '@tms/shared';
import SyncIcon from "@mui/icons-material/Sync"; // Import the Sync icon
import WialonCard from './WialonCard';



const dummyStatuses = [
    { status: 'All', count: 10 },
    { status: 'Ligth Duty', count: 5 },
    { status: 'Medium Duty', count: 3 },
    { status: 'Heavy Duty', count: 2 },
];

const VehiclePageV2 = () => {
    const { t } = useTranslation("vehicle");

    const [vehicles, setVehicles] = useState([]);
    const [wialonVehicles, setWialonVehicles] = useState([]);
    const [loading, setLoading] = useState(false); // Add loading state
    const [selectedStatus, setSelectedStatus] = useState('All');
    const [statuses, setStatuses] = useState(dummyStatuses);
    const [viewType, setViewType] = useState('grid');
    const [selectedVehicle, setSelectedVehicle] = useState(null); // For editing
    const [showVehicleForm, setShowVehicleForm] = useState(false);
    const [totalItems, setTotalItems] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const isMobile = useMediaQuery('(max-width: 415px)');
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success',
    });
    const [showConfirm, setShowConfirm] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const isStatusDropdown = useMediaQuery('(max-width: 1550px)');

    const [isSynced, setIsSynced] = useState(false); // State to manage sync status

    // Fetch vehicles from the API
    const fetchVehicles = async () => {
        try {
            const response = await getAllVehicles({
                page: currentPage - 1, // Convert to 0-based for API
                size: pageSize
            });
            setVehicles(response.content);
            setTotalItems(response.totalElements);
            setCurrentPage(response.currentPage + 1); // Convert back to 1-based for state
            // setSnackbar({
            //     open: true,
            //     message: 'Vehicles fetched successfully',
            //     severity: 'success',
            // });
        } catch (error) {
            // console.error('Error fetching vehicles: ', error);
            // setSnackbar({
            //     open: true,
            //     message: 'Error fetching vehicles',
            //     severity: 'error',
            // });
        }
    };


    const fetchWialonVehicles = async () => {
        setLoading(true); // Set loading to true before API call
        try {
            const response = await getAllWialonVehicles({
                page: currentPage - 1, // Convert to 0-based for API
                size: pageSize,
            });
            setWialonVehicles(response.content);
            setTotalItems(response.totalElements);
            setSnackbar({
                open: true,
                message: t("vehiclesFetched"),
                severity: "success",
            });
        } catch (error) {
            console.error("Error fetching wialon vehicles: ", error);
            setSnackbar({
                open: true,
                message: t("errorFetchingWialonVehicles"),
                severity: "error",
            });
        } finally {
            setLoading(false); // Set loading to false after API call
        }
    };

    const handleSyncToggle = () => {
        setIsSynced((prev) => !prev);
    };

    // Fetch vehicles on component mount
    useEffect(() => {
        if (!isSynced) {
            fetchVehicles();
        } else {
            fetchWialonVehicles();
        }
    }, [currentPage, pageSize, isSynced]);

    const handleStatusClick = (status) => {
        setSelectedStatus(status);
    };

    const openConfirmation = (id) => {
        setSelectedId(id);
        setShowConfirm(true);
    };

    const handleDelete = async (id) => {
        try {
            await deleteVehicle(id);
            setSnackbar({
                open: true,
                message: 'Vehicle deleted successfully',
                severity: 'success',
            });
            fetchVehicles();
        } catch (error) {
            console.error('Error deleting vehicle:', error);
            setSnackbar({
                open: true,
                message: 'Error deleting vehicle: ' + error.response.data.message,
                severity: 'error',
            });
        }
    };

    const handleUpdate = (vehicle) => {
        setSelectedVehicle(vehicle); // Set the vehicle to be edited
        setShowVehicleForm(true); // Show the form
        fetchVehicles();
    };

    const handleSaveComplete = () => {
        // setShowVehicleForm(false);
        setSelectedVehicle(null);
        fetchVehicles();
    };

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
    };

    const handlePageSizeChange = (newSize) => {
        setPageSize(newSize);
        setCurrentPage(1); // Reset to first page when changing page size
    };

    if (showVehicleForm) {
        return (
            <VehicleForm
                vehicle={selectedVehicle}
                onSaveComplete={handleSaveComplete}
            />
        );
    }

    return (
        <div style={{ height: '82vh', padding: 0, backgroundColor: '#F7F7F7', display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* <Box display={"grid"} gridTemplateColumns={{ xs: "1fr", sm: "repeat(2,1fr)", md: "repeat(3, 1fr)" }} gap={2}> */}
            {/* <Box display={"grid"} gridTemplateColumns={"repeat(3, 1fr)"} gap={2}>
                <AutocompleteField
                    label={t('selectManufacturer')}
                    options={[]}
                    placeholder={t('manufacturer')}
                />
                <AutocompleteField
                    label={t('selectCategory')}
                    options={[]}
                    placeholder={t('category')}
                />
                <AutocompleteField
                    label={t('selectModel')}
                    options={[]}
                    placeholder={t('model')}
                />
            </Box> */}

            <Box display="flex" justifyContent="space-between" alignItems="center" gap={2}>
                {isStatusDropdown ? (
                    <StatusDropdown
                        value={selectedStatus}
                        onChange={(e) => handleStatusClick(e.target.value)}
                        options={statuses}
                    />
                ) : (
                    <StatusIndicators
                        statuses={statuses}
                        selectedStatus={selectedStatus}
                        handleStatusClick={handleStatusClick}
                    />
                )}

                <Box display="flex" gap={2}>
                    <Button
                        variant="contained"
                        color={isSynced ? "error" : "success"} // Change color based on state
                        sx={{ whiteSpace: "nowrap", width: "fit-content" }}
                        endIcon={<SyncIcon />}
                        onClick={handleSyncToggle} // Handle button click
                    >
                        {isSynced ? "Unsync wialon" : "Sync wialon"}{" "}
                        {/* Change text based on state */}
                    </Button>
                    <Box flex={1}>
                        <GenericSearch
                            data={vehicles}
                            onSearch={(data) => setFilteredVehicles(data)}
                            placeholder="Search vehicles..."
                            isMobile={isMobile}
                        />
                    </Box>
                    <OpenFormButton
                        label={t('addVehicle')}
                        onClick={() => setShowVehicleForm(true)}
                        backgroundColor="#313131"
                        color="#FFFFFF"
                        fontSize={{ xs: '9px', md: '12px' }}
                        endIcon={<AddIcon />}
                        sx={{ whiteSpace: 'nowrap' }}
                    />
                </Box>
            </Box>

            {loading ? ( // Show loading message or spinner
                <Box
                    display="flex"
                    justifyContent="center"
                    alignItems="center"
                    height="100%"
                >
                    <Typography variant="h6" color="textSecondary">
                        {t("loading")}...
                    </Typography>
                </Box>
            ) : vehicles.length === 0 ? (
                <Box
                    display="flex"
                    justifyContent="center"
                    alignItems="center"
                    height="100%"
                    padding={2}
                >
                    <Typography variant="h6" color="textSecondary">
                        {t("noVehiclesFound")}
                    </Typography>
                </Box>
            ) : (
                <Box
                    display="flex"
                    flexWrap="wrap"
                    gap={2}
                    overflow={"auto"}
                    padding={2}
                    flex={1}
                >
                    {!isSynced
                        ? vehicles.map((vehicle) => (
                            <VehicleCard
                                key={vehicle.id}
                                vehicle={vehicle}
                                onDelete={openConfirmation}
                                onUpdate={handleUpdate} // Pass the update handler
                            />
                        ))
                        : // <pre style={{ whiteSpace: "pre-wrap", wordWrap: "break-word" }}>
                        //   {JSON.stringify(vehicles, null, 2)}
                        // </pre>

                        // <Box>
                        //   {wialonVehicles.map((vehicle, index) => (
                        //     <React.Fragment key={vehicle.id}>
                        //       <Typography variant="body2" style={{ whiteSpace: "pre-wrap" }}>
                        //         {JSON.stringify(vehicle, null, 2)}
                        //       </Typography>
                        //       {index < wialonVehicles.length - 1 && <hr color="blue" />}
                        //     </React.Fragment>
                        //   ))}
                        // </Box>
                        wialonVehicles.map((vehicle) => (
                            <WialonCard key={vehicle.id} data={vehicle} />
                        ))}
                </Box>


            )}

            <PaginationComponent
                totalItems={totalItems}
                pageSize={pageSize}
                currentPage={currentPage}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
                first={currentPage === 1}
                last={currentPage >= Math.ceil(totalItems / pageSize)}
                empty={totalItems === 0}
            />

            <SnackbarComponent
                open={snackbar.open}
                handleClose={() => setSnackbar({ ...snackbar, open: false })}
                message={snackbar.message}
                severity={snackbar.severity}
            />
            <ConfirmationDialog
                visible={showConfirm}
                onAccept={() => handleDelete(selectedId)}
                onReject={() => setShowConfirm(false)}
                message="Do you really want to delete this vehicle?"
                header="Delete Confirmation"
            />
        </div>
    );
};

export default VehiclePageV2;