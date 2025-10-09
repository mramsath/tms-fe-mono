import React from "react";
import { Box, Button, IconButton, TextField, Typography } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { getTenantColors } from '../utils/tenantTheme';

const Header = ({ onBackClick, headerText, isEdit, id, created_at, userEmail }) => {
  const themeColors = getTenantColors(userEmail);
  return (
    <Box display={"flex"} justifyContent={"space-between"} flexDirection={{ xs: "column", md: "row" }}>
      <Box display="flex" alignItems="center" mb={2} gap={2}>
        <Button
          onClick={onBackClick}
          style={{
            backgroundColor: themeColors.backgroundTertiary || "#F7F7F7",
            height: "56px",
            width: "56px", // make it square
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          color="primary"
        >
          <ArrowBackIcon />
        </Button>

        <Box display="flex" flexDirection="column" gap={0} style={{ width: "100%" }}>
          <Typography variant="subtitle1" style={{ color: themeColors.textMuted || "#CACACA" }} fontWeight={700}>
            {headerText}
          </Typography>
          {isEdit && (
            <Typography variant="subtitle1" style={{ color: themeColors.primary || "#00732A" }} fontWeight={600}>
              {id}
            </Typography>
          )}
        </Box>
      </Box>
      {isEdit && (
        <Box
          display="flex"
          alignItems="center"
          gap={1}
          // justifyContent="space-between"
          sx={{
            backgroundColor: themeColors.hover || "#DDEDFF",
            color: themeColors.primary || "#053E7F",
            borderRadius: "8px",
            padding: "8px 16px",
            height: "fit-content",
            display: "flex",
            justifyContent: { xs: "center", md: "flex-start" },
          }}
        >
          <Typography variant="body1" style={{ fontWeight: "bold" }}>
            {/* {formik.values.orderDate.split('T')[0]} */}
            {created_at ? new Date(created_at).toISOString().split("T")[0] : new Date().toISOString().split("T")[0]}
          </Typography>{" "}
          |
          <Typography variant="body1" style={{ fontWeight: "bold" }}>
            {created_at ? new Date(created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default Header;
