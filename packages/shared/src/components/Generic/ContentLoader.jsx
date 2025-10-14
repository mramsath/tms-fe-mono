import React from "react";
import { Box, Typography } from "@mui/material";
import { ClipLoader } from "react-spinners";

const ContentLoader = ({ 
  message = "Loading...", 
  size = 100, 
  color = "#053E7F",
  height = "100vh",
  showMessage = true 
}) => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        height,
        backgroundColor: "#f5f5f5",
        gap: 2
      }}
    >
      <ClipLoader color={color} size={size} />
      {showMessage && (
        <Typography variant="h6" color="text.secondary">
          {message}
        </Typography>
      )}
    </Box>
  );
};

export default ContentLoader;
