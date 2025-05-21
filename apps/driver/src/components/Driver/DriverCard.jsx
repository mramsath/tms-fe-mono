import React from "react";
import { Box, Typography, IconButton, Chip, useMediaQuery, useTheme } from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { useTranslation } from "react-i18next";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { ThreeDotMenu } from "@tms/shared";

const DriverCard = ({ driver, onDelete, onUpdate }) => {
  const { t } = useTranslation("driver");
  const theme = useTheme();
  const { firstName, lastName, id, active, primaryPhoneNumber, licenseValidity, healthCondition, vehicleCategories, licenseNumber } = driver;

  // // Media queries for responsive width
  // const isSmallScreen = useMediaQuery('(max-width: 616px)');
  // const isMediumScreen = useMediaQuery('(max-width: 1050px)');
  // const isLargeScreen = useMediaQuery('(max-width: 1320px)');
  // const isExtraLargeScreen = useMediaQuery('(max-width: 1580px)');

  // Media queries using MUI's default breakpoints
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm")); // xs and below
  const isMediumScreen = useMediaQuery(theme.breakpoints.down("md")); // sm and below
  const isLargeScreen = useMediaQuery(theme.breakpoints.down("lg")); // md and below
  const isExtraLargeScreen = useMediaQuery(theme.breakpoints.down("xl")); // lg and below

  // const getWidth = () => {
  //     if (isSmallScreen || isClicked && isMediumScreen) return '100%';
  //     if (isMediumScreen || isClicked && isLargeScreen) return '48.7%';
  //     if (isLargeScreen || isClicked && isExtraLargeScreen) return '31.8%';
  //     if (isExtraLargeScreen || isClicked) return '23.8%';
  //     return '19%';
  // };

  const getWidth = () => {
    if (isSmallScreen) return "100%";
    if (isMediumScreen) return "48.7%";
    if (isLargeScreen) return "31.8%";
    return "23.8%";
  };

  const menuOptions = [
    { label: "Update", action: () => onUpdate(driver), icon: <EditIcon fontSize="small" /> },
    { label: "Delete", action: () => onDelete(driver.id), icon: <DeleteIcon fontSize="small" />, disabled: false },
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
        gap: "8px",
        fontFamily: "Lato, sans-serif",
      }}
      // onClick={onClick}
    >
      {/* Driver Name and Status */}
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Box>
          <Typography
            variant="body1"
            sx={{
              fontWeight: "500",
              color: "#1F1E1E",
              fontSize: "14px",
            }}
          >
            {`${firstName} ${lastName}`}
          </Typography>
          <Typography
            variant="body1"
            sx={{
              fontWeight: "500",
              color: "#276CB9",
              fontSize: "12px",
            }}
          >
            {id}
          </Typography>
        </Box>
        <Chip
          label={active ? "Active" : "Inactive"}
          sx={{
            backgroundColor: active === true ? "#006355" : "#CACACA",
            color: active === true ? "#EBFFF8" : "#F7F7F7",
            fontSize: "12px",
            height: "24px",
            borderRadius: "4px",
          }}
          disabled={active !== true}
        />
      </Box>

      {/* Phone Number */}
      <Box>
        <Typography
          variant="body2"
          sx={{
            fontWeight: "400",
            color: "#4A4A4A",
            fontSize: "12px",
          }}
        >
          {t("primaryPhoneNumber")}
        </Typography>
        <Typography
          variant="body1"
          sx={{
            fontWeight: "500",
            color: "#1F1E1E",
            fontSize: "12px",
          }}
        >
          {primaryPhoneNumber}
        </Typography>
      </Box>

      {/* Vehicle Category and Health Status */}
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Box>
          <Typography
            variant="body2"
            sx={{
              fontWeight: "400",
              color: "#4A4A4A",
              fontSize: "12px",
            }}
          >
            {t("vehicleCategory")}
          </Typography>
          <Chip
            label={vehicleCategories[0]}
            sx={{
              backgroundColor: "#DDEDFF",
              color: "#053E7F",
              fontSize: "12px",
              height: "24px",
              borderRadius: "4px",
            }}
          />
        </Box>
        <Chip
          label={healthCondition}
          sx={{
            backgroundColor: healthCondition === "healthy" ? "#CBFFDE" : "#FFD4D1",
            color: healthCondition === "healthy" ? "#00732A" : "#8B322C",
            fontSize: "12px",
            height: "24px",
          }}
        />
      </Box>

      {/* License Validity */}
      <Box>
        <Typography
          variant="body2"
          sx={{
            fontWeight: "400",
            color: "#4A4A4A",
            fontSize: "12px",
          }}
        >
          {t("licenseValidity")}
        </Typography>
        <Typography
          variant="body1"
          sx={{
            fontWeight: "500",
            color: "#1F1E1E",
            fontSize: "12px",
          }}
        >
          {new Date(licenseValidity).toISOString().split("T")[0]}
        </Typography>
      </Box>

      <Box display={"flex"} justifyContent={"space-between"} alignItems={"end"}>
        {/* License Number */}
        <Box>
          <Typography
            variant="body2"
            sx={{
              fontWeight: "400",
              color: "#4A4A4A",
              fontSize: "12px",
            }}
          >
            {t("licenseNumber")}
          </Typography>
          <Typography
            variant="body1"
            sx={{
              fontWeight: "500",
              color: "#1F1E1E",
              fontSize: "12px",
            }}
          >
            {licenseNumber}
          </Typography>
        </Box>
        {/* Three Dots Menu */}
        <ThreeDotMenu options={menuOptions} />
        {/* Three Dots Icon */}
        {/* <IconButton
          sx={{
            color: "#555555",
            padding: 0, // Removes extra padding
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

export default DriverCard;
