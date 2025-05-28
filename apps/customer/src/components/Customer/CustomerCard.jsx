import React from "react";
import { Box, Typography, IconButton, useMediaQuery } from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { ThreeDotMenu } from "@tms/shared";
import { useTranslation } from "react-i18next";

const CustomerCard = ({ customer, onDelete, onUpdate }) => {
  const { t } = useTranslation("customer");

  const showValue = (value) => (value ? value : t("status.notAvailable"));

  // Media queries for responsive width
  const isSmallScreen = useMediaQuery("(max-width: 616px)");
  const isMediumScreen = useMediaQuery("(max-width: 1050px)");
  const isLargeScreen = useMediaQuery("(max-width: 1320px)");
  const isExtraLargeScreen = useMediaQuery("(max-width: 1580px)");

  const getWidth = () => {
    if (isSmallScreen) return "100%";
    if (isMediumScreen) return "48.7%";
    if (isLargeScreen) return "31.8%";
    if (isExtraLargeScreen) return "23.8%";
    return "19%";
  };

  const formatLocation = (location) => {
    const parts = [location.name, location.street, location.area, location.city, location.state, location.postalCode, location.country].filter((part) => part && part.trim() !== "");

    return parts.join(", ");
  };

  const menuOptions = [
    { label: t("actions.update"), action: () => onUpdate(customer), icon: <EditIcon fontSize="small" /> },
    { label: t("actions.delete"), action: () => onDelete(customer.customerId), icon: <DeleteIcon fontSize="small" /> },
  ];

  return (
    <Box
      sx={{
        width: getWidth(),
        height: "fit-content",
        borderRadius: "8px",
        backgroundColor: "#FFFFFF",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        fontFamily: "Lato, sans-serif",
        gap: "8px",
      }}
    >
      <Box display={"flex"} justifyContent={"space-between"} alignItems={"start"}>
        <Box>
          <Typography variant="body2" sx={{ fontWeight: "400", color: "#4A4A4A", fontSize: "12px" }}>
            {showValue(customer.customerName)}
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: "500", color: "#276CB9", fontSize: "12px" }}>
            {showValue(customer.branchName)}
          </Typography>
        </Box>

        <Typography
          sx={{
            backgroundColor: customer.isActive ? "#006355" : "#D32F2F", // green or red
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
          {customer.isActive ? t("status.active") : t("status.inactive")}
        </Typography>
      </Box>

      <Box>
        <Typography variant="body2" sx={{ fontWeight: "400", color: "#4A4A4A", fontSize: "12px" }}>
          {t("location")}
        </Typography>
        <Typography variant="body1" sx={{ fontWeight: "500", color: "#1F1E1E", fontSize: "12px" }}>
          {customer?.deliveryLocations?.length > 0 ? formatLocation(customer.deliveryLocations[0]) : t("status.notAvailable")}
        </Typography>
      </Box>

      <Box>
        <Typography variant="body2" sx={{ fontWeight: "400", color: "#4A4A4A", fontSize: "12px" }}>
          {t("phoneNumber")}
        </Typography>
        <Typography variant="body1" sx={{ fontWeight: "500", color: "#1F1E1E", fontSize: "12px" }}>
          {showValue(customer.contactInfo)}
        </Typography>
      </Box>

      <Box>
        <Typography variant="body2" sx={{ fontWeight: "400", color: "#4A4A4A", fontSize: "12px" }}>
          {t("email")}
        </Typography>
        <Typography variant="body1" sx={{ fontWeight: "500", color: "#1F1E1E", fontSize: "12px" }}>
          {showValue(customer.emailAddress)}
        </Typography>
      </Box>

      <Box display={"flex"} justifyContent={"space-between"} alignItems={"end"}>
        <Box>
          <Typography variant="body2" sx={{ fontWeight: "400", color: "#4A4A4A", fontSize: "12px" }}>
            {t("primaryContactDetails")}
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: "500", color: "#1F1E1E", fontSize: "12px" }}>
            {showValue(customer.contactPersonName)}
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: "500", color: "#1F1E1E", fontSize: "12px" }}>
            {showValue(customer.contactPersonEmail)}
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: "500", color: "#1F1E1E", fontSize: "12px" }}>
            {showValue(customer.contactPersonContact)}
          </Typography>
        </Box>
        {/* Three Dots Menu */}
        <ThreeDotMenu options={menuOptions} />
        {/* <IconButton
          sx={{
            color: "#555555",
            padding: 0,
            width: "fit-content",
            height: "fit-content",
          }}
        >
          <MoreVertIcon />
        </IconButton> */}
      </Box>
    </Box>
  );
};

export default CustomerCard;
