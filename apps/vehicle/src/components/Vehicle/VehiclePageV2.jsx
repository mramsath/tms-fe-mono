import { useState, useEffect } from 'react';
import { Box, Button, Typography, useMediaQuery } from '@mui/material';

import VehicleCard from './VehicleCard';
import VehicleForm from './VehicleFormV2';
import { useTranslation } from 'react-i18next';
import { getAllVehicles, deleteVehicle, updateVehicle, getAllWialonVehicles } from '../../services/VehicleService';
import AddIcon from '@mui/icons-material/Add';
import { AutocompleteField, ConfirmationDialog, GenericSearch, OpenFormButton, PaginationComponent, SnackbarComponent, SnackbarComponentMUI, StatusDropdown, StatusIndicators } from '@tms/shared';
import SyncIcon from "@mui/icons-material/Sync";
import WialonCard from './WialonCard';

const dummyStatuses = [
    { status: 'All', count: 10 },
    { status: 'Light Duty', count: 5 },
    { status: 'Medium Duty', count: 3 },
    { status: 'Heavy Duty', count: 2 },
];

const VehiclePageV2 = () => {
    const { t } = useTranslation("vehicle");

    const [vehicles, setVehicles] = useState([]);
    const [wialonVehicles, setWialonVehicles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState('All');
    const [statuses, setStatuses] = useState(dummyStatuses);
    const [viewType, setViewType] = useState('grid');
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [showVehicleForm, setShowVehicleForm] = useState(false);
    const [totalItems, setTotalItems] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    
    // Add search state
    const [searchQuery, setSearchQuery] = useState('');
    
    const isMobile = useMediaQuery('(max-width: 415px)');
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success',
    });
    const [showConfirm, setShowConfirm] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const isStatusDropdown = useMediaQuery('(max-width: 1550px)');

    const [isSynced, setIsSynced] = useState(false);

    // Fetch vehicles from the API
    const fetchVehicles = async () => {
        try {
            const params = {
                page: currentPage - 1, // Convert to 0-based for API
                size: pageSize
            };

            // Add search query
            if (searchQuery.trim()) {
                params.search = searchQuery.trim();
            }

            // Add status filter
            if (selectedStatus && selectedStatus !== 'All') {
                params.status = selectedStatus;
            }

            const response = await getAllVehicles(params);
            setVehicles(response.content);
            setTotalItems(response.totalElements);
            // Don't update currentPage here to avoid loops
        } catch (error) {
            console.error('Error fetching vehicles: ', error);
            // setSnackbar({
            //     open: true,
            //     message: 'Error fetching vehicles',
            //     severity: 'error',
            // });
        }
    };

    const fetchWialonVehicles = async () => {
        setLoading(true);
        try {
            const params = {
                page: currentPage - 1,
                size: pageSize,
            };

            // Add search query for Wialon vehicles too
            if (searchQuery.trim()) {
                params.search = searchQuery.trim();
            }

            const response = await getAllWialonVehicles(params);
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
            setLoading(false);
        }
    };

    const handleSyncToggle = () => {
        setIsSynced((prev) => !prev);
        // Clear search when switching sync modes
        setSearchQuery('');
        setCurrentPage(1);
    };

    // Main effect - fetch data when page, pageSize, or isSynced changes
    useEffect(() => {
        if (!isSynced) {
            fetchVehicles();
        } else {
            fetchWialonVehicles();
        }
    }, [currentPage, pageSize, isSynced]);

    // Debounced search effect
    useEffect(() => {
        const delayedSearch = setTimeout(() => {
            if (currentPage !== 1) {
                setCurrentPage(1);
            } else {
                if (!isSynced) {
                    fetchVehicles();
                } else {
                    fetchWialonVehicles();
                }
            }
        }, 500);

        return () => clearTimeout(delayedSearch);
    }, [searchQuery]);

    // Status effect
    useEffect(() => {
        if (currentPage !== 1) {
            setCurrentPage(1);
        } else {
            if (!isSynced) {
                fetchVehicles();
            } else {
                fetchWialonVehicles();
            }
        }
    }, [selectedStatus]);

    const handleStatusClick = (status) => {
        setSelectedStatus(status);
    };

    const handleSearch = (query) => {
        setSearchQuery(query);
    };

    const clearAllFilters = () => {
        setSearchQuery('');
        setSelectedStatus('All');
        setCurrentPage(1);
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
        setSelectedVehicle(vehicle);
        setShowVehicleForm(true);
    };

    const handleSaveComplete = () => {
        setSelectedVehicle(null);
        fetchVehicles();
    };

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
    };

    const handlePageSizeChange = (newSize) => {
        setPageSize(newSize);
        setCurrentPage(1);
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

                <Box display="flex" gap={2} alignItems="center">
                    <Button
                        variant="contained"
                        color={isSynced ? "error" : "success"}
                        sx={{ whiteSpace: "nowrap", width: "fit-content" }}
                        endIcon={<SyncIcon />}
                        onClick={handleSyncToggle}
                    >
                        {isSynced ? "Unsync wialon" : "Sync wialon"}
                    </Button>
                    
                    <Box flex={1} sx={{ minWidth: '300px' }}>
                        <GenericSearch
                            onSearch={handleSearch}
                            placeholder={`Search ${isSynced ? 'Wialon ' : ''}vehicles...`}
                            isMobile={isMobile}
                            value={searchQuery}
                        />
                    </Box>

                    {/* Clear Filters Button */}
                    {(searchQuery || selectedStatus !== 'All') && (
                        <Button 
                            variant="outlined" 
                            onClick={clearAllFilters}
                            size="small"
                            sx={{ whiteSpace: 'nowrap' }}
                        >
                            Clear Filters
                        </Button>
                    )}
                    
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

            {loading ? (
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
            ) : (vehicles.length === 0 && wialonVehicles.length === 0) ? (
                <Box
                    display="flex"
                    justifyContent="center"
                    alignItems="center"
                    height="100%"
                    padding={2}
                >
                    <Typography variant="h6" color="textSecondary">
                        {searchQuery || selectedStatus !== 'All'
                            ? "No vehicles found matching your criteria"
                            : t("noVehiclesFound")
                        }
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
                                onUpdate={handleUpdate}
                            />
                        ))
                        : wialonVehicles.map((vehicle) => (
                            <WialonCard key={vehicle.id} data={vehicle} />
                        ))
                    }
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

            <SnackbarComponentMUI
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