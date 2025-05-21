import React, { useEffect, useMemo, useState } from "react";
import { getAllCustomers, createCustomer, updateCustomer, deleteCustomer as deleteCustomerService } from "../../services/CustomerService";
import formatDate from "../../services/formatDate";
import { useTranslation } from "react-i18next";
import { Box, Button, Typography, useMediaQuery } from "@mui/material";
import SearchBox from "../SearchBox";
import AddIcon from "@mui/icons-material/Add";
import CountChips from "../CountChips";
import CustomerCard from "./CustomerCard";
import CustomerForm from "./CustomerForm";
import { ConfirmationDialog, ContentLoader, PaginationComponent, SnackbarComponent } from "@tms/shared";


const geofenceOptions = [
  { label: "Geofence 1", value: "geofence1" },
  { label: "Geofence 2", value: "geofence2" },
  // Add more options as needed
];

const tenantOptions = [
  { label: 111111, value: 111111 },
  { label: 222222, value: 222222 },
  // Add more options as needed
];

const statusOptions = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  // Add more options as needed
];

const CustomerPage = () => {
  const { t } = useTranslation();
  const [customerData, setCustomerData] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const isMobile = useMediaQuery("(max-width:600px)");
  const [open, setOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [isCustomerLoading, setIsCustomerLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [statusCounts, setStatusCounts] = useState({});
  const [searchText, setSearchText] = useState("");
  const [filteredData, setFilteredData] = useState(customerData);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [activeChip, setActiveChip] = useState("All");
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const formFields = [
    { name: "customerName", label: "Customer Name", required: true },
    { name: "billingAddress", label: "Billing Address", required: true },
    { name: "shippingAddress", label: "Shipping Address", required: true },
    { name: "contactInfo", label: "Contact Info", required: true },
    // { name: 'tenantId', label: 'Tenant', required: true, type: 'autocomplete', options: tenantOptions },
    { name: "geofence", label: "Geofence", required: true, type: "autocomplete", options: geofenceOptions },
    // { name: 'status', label: 'Status', required: true, type: 'autocomplete', options: statusOptions },
  ];

  const listColumns = [
    {
      key: "customerName",
      label: "Entity",
      align: "left",
    },
    {
      key: "branchName",
      label: "Branch",
      align: "left",
      render: () => <div>Colombo</div>,
    },

    // {
    //   key: "billingAddress",
    //   label: "Billing Address",
    //   align: "left",
    // },
    // {
    //   key: "shippingAddress",
    //   label: "Shipping Address",
    //   align: "left",
    // },
    {
      key: "status",
      label: "Status",
      align: "left",
      render: (value) => (
        <Typography
          sx={{
            backgroundColor: value ? "#006355" : "#D32F2F", // green or red
            color: "#EBFFF8",
            padding: "4px 8px",
            borderRadius: "4px",
            fontSize: "12px",
            fontWeight: "bold",
            textAlign: "center",
            width: "fit-content",
            height: "fit-content",
          }}
        >
          {value ? "Active" : "Inactive"}
        </Typography>
      ),
    },
    {
      key: "contactInfo",
      label: "Phone Number",
      align: "left",
    },
    {
      key: "tenantId",
      label: "Primary Contact",
      align: "left",
      render: (value, row) => (
        <div>
          <div style={{ fontWeight: "bold" }}>{row.contactPersonName || "N/A"}</div>
          <div style={{ fontSize: "0.85rem", color: "#6c757d" }}>{row.contactPersonEmail || "N/A"}</div>
          <div style={{ fontSize: "0.85rem", color: "#6c757d" }}>{row.contactPersonContact || "N/A"}</div>
        </div>
      ),
    },
    // {
    //   key: "createdBy",
    //   label: "Created By",
    //   align: "left",
    // },
    // {
    //   key: "updatedBy",
    //   label: "Updated By",
    //   align: "left",
    // },
    // {
    //   key: "createdAt",
    //   label: "Created At",
    //   align: "left",
    //   render: (value) => formatDate(value),
    // },
    // {
    //   key: "updatedAt",
    //   label: "Updated At",
    //   align: "left",
    //   render: (value) => formatDate(value),
    // },
    // {
    //   key: "status",
    //   label: "Status",
    //   align: "center",
    // },
  ];

  const handleSearch = (data) => {
    setFilteredData(data);
  };

  const openConfirmation = (id) => {
    setSelectedId(id);
    setShowConfirm(true);
  };
  const handleDelete = async (id) => {
    try {
      await deleteCustomerService(id); // Call the delete service
      setSnackbar({
        open: true,
        message: "Customer deleted successfully",
        severity: "success",
      });
      getAllCustomersData();
    } catch (error) {
      console.error("Error deleting customer:", error);
      setSnackbar({
        open: true,
        message: "Error deleting customer",
        severity: "error",
      });
    }
  };

  const handleCancelClick = () => {
    setOpen(false);
    setSelectedCustomer(null);
  };
  const handleUpdate = (customer) => {
    setSelectedCustomer(customer);
    setOpen(true); // Show the form
  };

  const getAllCustomersData = async () => {
    try {
      setIsCustomerLoading(true);
      const response = await getAllCustomers({
        page: currentPage - 1, // Convert to 0-based for API
        size: pageSize
      });
      setCustomerData(response.content);
      setFilteredData(response.content);
      setTotalItems(response.totalElements);
      setCurrentPage(response.currentPage + 1); // Convert back to 1-based for state
      setStatusCounts({
        All: response.totalElements,
        Active: response.content.filter(c => c.isActive).length,
        Inactive: response.content.filter(c => !c.isActive).length,
      });
    } catch (error) {
      console.error("Error fetching customers:", error);
      setSnackbar({
        open: true,
        message: "Error fetching customers",
        severity: "error",
      });
    } finally {
      setIsCustomerLoading(false);
    }
  };

  useEffect(() => {
    getAllCustomersData();
  }, [currentPage, pageSize]);

  const handleStatusClick = (status) => {
    setSelectedStatus(status);
  };

  const onAdd = () => {
    setOpen(true);
  };
  const filteredCustomers = useMemo(() => {
    if (activeChip === "Active") {
      return filteredData.filter((c) => c.isActive);
    } else if (activeChip === "Inactive") {
      return filteredData.filter((c) => !c.isActive);
    } else {
      return filteredData;
    }
  }, [activeChip, filteredData]);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1); // Reset to first page when changing page size
  };

  if (open) {
    return <CustomerForm onCancelClick={handleCancelClick} snackbar={snackbar} setSnackbar={setSnackbar} getAllCustomersData={getAllCustomersData} selectedCustomer={selectedCustomer} />;
  }
  return (
    <React.Fragment>
      <div style={{
        height: '82vh',
        position: 'relative',
        padding: '0px',
        backgroundColor: '#F7F7F7',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      }}>
        <Box display={"flex"} flexDirection={{ xs: "column", md: "row" }} justifyContent={"space-between"} my={2}>
          <Box mb={{ xs: 2, md: 0 }}>
            <CountChips customerData={filteredData} activeChip={activeChip} setActiveChip={setActiveChip} />
          </Box>
          {isMobile && <SearchBox data={customerData} isMobile={isMobile} onSearch={handleSearch} listColumns={listColumns} />}

          <Box display={"flex"} gap={4} justifyContent={{ xs: "space-between", md: "flex-start" }} mt={{ xs: 2, md: 0 }}>
            {!isMobile && <SearchBox data={customerData} isMobile={isMobile} onSearch={handleSearch} listColumns={listColumns} />}
            <Button
              variant="contained"
              endIcon={!isMobile && <AddIcon />}
              onClick={onAdd}
              sx={{
                float: "right",
                backgroundColor: "#313131",
                color: "white",
                borderRadius: "4px",
                py: 1,
                px: 2,
                fontWeight: 600,
                textTransform: "none",
                letterSpacing: "0.5px",
                minWidth: isMobile ? "auto" : "64px",
                boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
              }}
            >
              {isMobile ? <AddIcon /> : "Add Customer"}
            </Button>
          </Box>
        </Box>
        {isCustomerLoading ? (
          <ContentLoader />
        ) : (
          <Box sx={{ display: "flex", gap: "16px", flexWrap: "wrap", overflow: "auto", flex: 1 }}>
            {filteredCustomers.length === 0 ? (
              <Box sx={{ 
                width: "100%", 
                display: "flex", 
                justifyContent: "center", 
                alignItems: "center",
                color: "#666",
                fontSize: "1.1rem"
              }}>
                No customers found
              </Box>
            ) : (
              filteredCustomers.map((customer, index) => (
                <CustomerCard key={index} customer={customer} onDelete={openConfirmation} onUpdate={handleUpdate} />
              ))
            )}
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

        <SnackbarComponent open={snackbar.open} handleClose={() => setSnackbar({ ...snackbar, open: false })} message={snackbar.message} severity={snackbar.severity} />
        <ConfirmationDialog
          visible={showConfirm}
          onAccept={() => handleDelete(selectedId)}
          onReject={() => setShowConfirm(false)}
          message="Do you really want to delete this item?"
          header="Delete Confirmation"
        />
      </div>
    </React.Fragment>
  );
};

export default CustomerPage;
