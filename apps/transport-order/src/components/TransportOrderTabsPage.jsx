import React, { useState } from "react";
import { Box, TextField, InputAdornment, Button, useMediaQuery, Select, MenuItem } from "@mui/material";
import { useTranslation } from "react-i18next";
import { StatusDropdown, StatusIndicators } from "@tms/shared";

const TransportOrderTabsPage = ({ selectedStatus, setSelectedStatus, currentStatuses, setFormType, setShowForm, selectedOrders }) => {
  const isStatusDropdown = useMediaQuery("(max-width: 1550px)"); // Check if the screen width is 600px or less
  const [dropdownValue, setDropdownValue] = useState(selectedStatus);

  const isMobile = useMediaQuery("(max-width: 885px)"); // Check if the screen width is 850px or less

  const { t } = useTranslation("transportOrder"); 

  const handleDropdownChange = (event) => {
    const newStatus = event.target.value;
    setDropdownValue(newStatus);
    handleStatusClick(newStatus);
  };

  const handleStatusClick = (status) => {
    setSelectedStatus(status);
    // console.log("Selected Status:", selectedStatus);
  };

  const handleNewOrderClick = () => {
    setFormType("order"); // Set type to 'order'
    setShowForm(true); // Show the new page
  };

  const handleNewJobClick = () => {
    setFormType("job"); // Set type to 'job'
    setShowForm(true); // Show the new page
  };

  return (
    <Box>
      <Box display="flex" alignItems="center" gap={1} justifyContent="space-between">
        {/* Status Indicators */}
        <Box display="flex" gap="16px" width={isMobile ? "50%" : isStatusDropdown ? "278px" : "auto"}>
          {isStatusDropdown ? (
            <StatusDropdown
              value={dropdownValue}
              onChange={handleDropdownChange}
              options={currentStatuses}
            />
          ) : (
            // Use the reusable StatusIndicators component for larger screens
            <StatusIndicators statuses={currentStatuses} selectedStatus={selectedStatus} handleStatusClick={handleStatusClick} />
          )}
        </Box>

        <Box display="flex" gap={1} width={isMobile ? "50%" : "auto"} justifyContent={isMobile ? "space-between" : "flex-end"}>
          {/* New Job Button */}
          <Button
            variant="contained"
            sx={{
              width: { xs: "50%", md: "auto" },
              height: "38px",
              borderRadius: "4px",
              gap: "8px",
              padding: "12px",
              backgroundColor: selectedOrders.length > 0 ? "#313131" : "#d3d3d3",
              color: "#ffffff",
              fontSize: { xs: "9px", md: "12px" },
            }}
            endIcon={<i className="pi pi-truck" />}
            onClick={handleNewJobClick}
            disabled={selectedOrders.length === 0} // Disable if no orders are selected
          >
            {isMobile ? "New Job" : t("jobs.newTransportJob")}
          </Button>

          {/* New Order Button */}
          <Button
            variant="contained"
            sx={{
              width: { xs: "50%", md: "auto" },
              height: "38px",
              borderRadius: "4px",
              gap: "6px",
              padding: "12px",
              backgroundColor: selectedOrders.length > 0 ? "#d3d3d3" : "#0E4E97",
              color: "#ffffff",
              fontSize: { xs: "9px", md: "12px" },
            }}
            endIcon={<i style={{ fontSize: "12px" }} className="pi pi-plus" />}
            onClick={handleNewOrderClick}
            disabled={selectedOrders.length > 0} // Disable if orders are selected
          >
            {t("orders.newOrder")}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default TransportOrderTabsPage;
