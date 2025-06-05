import { useEffect, useState } from "react";
import { getAllDrivers, deleteDriver, getAllWialonDrivers } from "../../services/DriverService";
import { Box, Button, Typography, useMediaQuery } from "@mui/material";
import { useTranslation } from "react-i18next";
import DriverCard from "./DriverCard";
import DriverForm from "./DriverFormV2";
import { ConfirmationDialog, GenericSearch, PaginationComponent, SnackbarComponent, StatusIndicators } from "@tms/shared";
import SyncIcon from "@mui/icons-material/Sync"; // Import the Sync icon
import WialonCard from "./WialonCard";




const dummyStatuses = [
  { status: 'All', count: 10 },
  { status: 'Ligth Duty', count: 5 },
  { status: 'Medium Duty', count: 3 },
  { status: 'Heavy Duty', count: 2 },
];



const DriverPageV2 = () => {
  const [selectedStatus, setSelectedStatus] = useState("All"); // State to hold the selected status
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(false); // Add loading state

  const [wialonDrivers, setWialonDrivers] = useState([]);
  const [filteredDrivers, setFilteredDrivers] = useState([]);
  const [selectedDrivers, setSelectedDrivers] = useState([]);
  const [showNewDriverPage, setShowNewDriverPage] = useState(false);
  const [dateRange, setDateRange] = useState(null);
  const [statusCounts, setStatusCounts] = useState({});
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [viewType, setViewType] = useState("grid");
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const isMobile = useMediaQuery("(max-width: 415px)");
  const { t } = useTranslation("driver");
  const [open, setOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const [isSynced, setIsSynced] = useState(false); // State to manage sync status


  const dummyDrivers = [
    {
      id: "1234566",
      name: "Madhushan Dissanayake",
      phoneNumber: "+94763333333",
      vehicleCategory: "Light duty",
      licenseValidity: "28/09/2025",
      licenseNumber: "B123456789012",
      status: "Active",
      healthStatus: "Healthy",
    },
    {
      id: "1234567",
      name: "John Doe",
      phoneNumber: "+94761234567",
      vehicleCategory: "Heavy duty",
      licenseValidity: "15/12/2024",
      licenseNumber: "B987654321098",
      status: "Inactive",
      healthStatus: "Unhealthy",
    },
  ];

  const fields = [
    {
      key: "entity",
      label: "Entity",
      align: "left",
      render: (value, row) => (
        <div>
          <div style={{ fontWeight: "bold" }}>{row.name}</div>
          <div style={{ fontSize: "0.85rem", color: "#6c757d" }}>{row.id}</div>
        </div>
      ),
    },
    { key: "phoneNumber", label: "Phone Number", align: "left" },
    { key: "vehicleCategory", label: "Vehicle Category", align: "left" },
    { key: "licenseValidity", label: "License Validity", align: "left" },
    { key: "licenseNumber", label: "License Number", align: "left" },
    { key: "status", label: "Status", align: "center" },
    { key: "healthStatus", label: "Health Status", align: "center" },
  ];

  // const calculateStatusCounts = (drivers) => {
  //   const initialCounts = drivers.reduce(
  //     (acc, driver) => {
  //       const status = driver.status.toUpperCase();
  //       if (!acc[status]) acc[status] = 0;
  //       return acc;
  //     },
  //     { All: 0 }
  //   );

  //   const counts = drivers.reduce((acc, driver) => {
  //     const status = driver.status.toUpperCase();
  //     if (status in acc) {
  //       acc[status] += 1;
  //       acc["All"] += 1;
  //     }
  //     return acc;
  //   }, initialCounts);

  //   setStatusCounts(counts);
  // };

  const handleStatusClick = (status) => {
    setSelectedStatus(status);
  };

  const handleCancelClick = () => {
    setShowNewDriverPage(false);
    setSelectedDriver(null);
  };
  const handleUpdate = (driver) => {
    setSelectedDriver(driver);
    setShowNewDriverPage(true); // Show the form
  };

  // useEffect(() => {
  //   if (selectedStatus === "All") {
  //     setFilteredDrivers(drivers);
  //   } else {
  //     setFilteredDrivers(drivers.filter((driver) => driver.status.toUpperCase() === selectedStatus));
  //   }
  // }, [selectedStatus, drivers]);

  const fetchDrivers = async () => {
    setLoading(true); // Set loading to true
    try {
      const response = await getAllDrivers({
        page: currentPage - 1, // Convert to 0-based for API
        size: pageSize,
      });
      setDrivers(response.content);
      setTotalItems(response.totalElements);
      // setCurrentPage(response.currentPage + 1); // Convert back to 1-based for state
    } catch (error) {
      console.error("Error fetching drivers:", error);
      // setSnackbar({
      //   open: true,
      //   message: "Error fetching drivers",
      //   severity: "error",
      // });
    } finally {
      setLoading(false); // Set loading to false
    }
  };

  const fetchWialonDrivers = async () => {
    setLoading(true); // Set loading to true
    try {
      const response = await getAllWialonDrivers({
        page: currentPage - 1, // Convert to 0-based for API
        size: pageSize,
      });
      setWialonDrivers(response.content);
      setTotalItems(response.totalElements);
      // setCurrentPage(response.currentPage + 1); // Convert back to 1-based for state
    } catch (error) {
      console.error("Error fetching wialon drivers:", error);
      // setSnackbar({
      //   open: true,
      //   message: "Error fetching wialon drivers",
      //   severity: "error",
      // });
    } finally {
      setLoading(false); // Set loading to false
    }
  };

  const handleSyncToggle = () => {
    setIsSynced((prev) => !prev);
  };

  // Fetch drivers on component mount
  useEffect(() => {
    if (!isSynced) {
      fetchDrivers();
    } else {
      fetchWialonDrivers();
    }
  }, [currentPage, pageSize, isSynced]); // Add isSynced as a dependency

  const openConfirmation = (id) => {
    setSelectedId(id);
    setShowConfirm(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteDriver(id); // Call the delete service
      setSnackbar({
        open: true,
        message: "Driver deleted successfully",
        severity: "success",
      });
      fetchDrivers();
    } catch (error) {
      console.error("Error deleting driver:", error);
      setSnackbar({
        open: true,
        message: "Error deleting driver",
        severity: "error",
      });
    }
  };

  const handleSearch = (filteredData) => {
    // setFilteredDrivers(filteredData);
  };

  const handleCardClick = (driver) => {
    setSelectedDriver(driver); // Set the selected driver
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1); // Reset to first page when changing page size
  };

  if (showNewDriverPage) {
    return <DriverForm getAllDriversData={fetchDrivers} selectedDriver={selectedDriver} />; // Replace with actual NewDriverPage component
  }

  return (
    <div style={{ height: "82vh", padding: "16px", backgroundColor: "#F7F7F7", display: "flex", flexDirection: "column", gap: "16px" }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" gap={2}>
        {/* Status Indicators */}
        <StatusIndicators statuses={dummyStatuses} selectedStatus={selectedStatus} handleStatusClick={handleStatusClick} />

        <Box display="flex" gap={2} flexDirection={{ sm: "column", md: "row", xs: "column" }}>
          {/* <GridListViewButtons viewType={viewType} setViewType={setViewType} /> */}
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
          <GenericSearch data={drivers} onSearch={handleSearch} placeholder={"search..."} isMobile={isMobile} />
          <Button
            variant="contained"
            style={{
              backgroundColor: "#313131",
              color: "#ffffff",
              fontSize: isMobile ? "9px" : "12px",
            }}
            onClick={() => setShowNewDriverPage(true)}
            endIcon={<i className="pi pi-plus" style={{ fontSize: "1rem", color: "#ffffff" }}></i>}
          >
            {t("addDriver")}
          </Button>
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
      ) : drivers.length === 0 ? (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          height="100%"
          padding={2}
        >
          <Typography variant="h6" color="textSecondary">
            {t("noDriversFound")}
          </Typography>
        </Box>
      ) : (
          (
            <Box
              display="flex"
              flexWrap="wrap"
              gap={2}
              overflow={"auto"}
              padding={2}
              flex={1}
            >
              {!isSynced
                ? drivers.map((driver) => (
                  <DriverCard
                    key={driver.id}
                    driver={driver}
                    onDelete={openConfirmation}
                    onUpdate={handleUpdate}
                  />
                ))
                : // <pre style={{ whiteSpace: "pre-wrap", wordWrap: "break-word" }}>
                //   {JSON.stringify(drivers, null, 2)}
                // </pre>

                // <Box>
                //   {wialonDrivers.map((driver, index) => (
                //     <React.Fragment key={driver.id}>
                //       <Typography
                //         variant="body2"
                //         style={{ whiteSpace: "pre-wrap" }}
                //       >
                //         {JSON.stringify(driver, null, 2)}
                //       </Typography>
                //       {index < wialonDrivers.length - 1 && <hr color="blue" />}
                //     </React.Fragment>
                //   ))}
                // </Box>

                wialonDrivers.map((driver) => (
                  <WialonCard key={driver.id} data={driver} />
                ))}
            </Box>
          )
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

      {/* <Box display={'flex'} flexDirection={isMobile?'column-reverse':'row'} gap={2} p={2}> */}

      {/* Detailed View */}
      {/*selectedDriver && (
                    <Box style={{ backgroundColor: '#FFFFFF', padding: '16px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)', position: 'relative', }}>
                        {/* Close Button /}
                        <Button
                            onClick={() => setSelectedDriver(null)}
                            style={{
                                position: 'absolute',
                                top: '8px',
                                right: '8px',
                                backgroundColor: '#f44336',
                                color: '#FFFFFF',
                                minWidth: '32px',
                                minHeight: '32px',
                                borderRadius: '50%',
                                fontSize: '16px',
                                lineHeight: '16px',
                                padding: '0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                            }}
                        >
                            &times;
                        </Button>

                        <Typography variant="h6" style={{ marginBottom: '16px' }}>
                            {t('driverDetails')}
                        </Typography>
                        <Typography variant="body1"><strong>{t('name')}:</strong> {selectedDriver.name}</Typography>
                        <Typography variant="body1"><strong>{t('phoneNumber')}:</strong> {selectedDriver.phoneNumber}</Typography>
                        <Typography variant="body1"><strong>{t('vehicleCategory')}:</strong> {selectedDriver.vehicleCategory}</Typography>
                        <Typography variant="body1"><strong>{t('licenseValidity')}:</strong> {selectedDriver.licenseValidity}</Typography>
                        <Typography variant="body1"><strong>{t('licenseNumber')}:</strong> {selectedDriver.licenseNumber}</Typography>
                        <Typography variant="body1"><strong>{t('status')}:</strong> {selectedDriver.status}</Typography>
                        <Typography variant="body1"><strong>{t('healthStatus')}:</strong> {selectedDriver.healthStatus}</Typography>
                    </Box>
                )*/}
      {/* </Box> */}
      <SnackbarComponent open={snackbar.open} handleClose={() => setSnackbar({ ...snackbar, open: false })} message={snackbar.message} severity={snackbar.severity} />
      <ConfirmationDialog
        visible={showConfirm}
        onAccept={() => handleDelete(selectedId)}
        onReject={() => setShowConfirm(false)}
        message="Do you really want to delete this item?"
        header="Delete Confirmation"
      />
    </div>
  );
};

export default DriverPageV2;
