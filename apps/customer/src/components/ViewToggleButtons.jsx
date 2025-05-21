import React, { useState } from "react";
import ViewModuleIcon from "@mui/icons-material/ViewModule"; // Grid icon
import ViewListIcon from "@mui/icons-material/ViewList"; // List icon
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Stack from "@mui/material/Stack";

const ViewToggleButtons = ({ view, setView }) => {
  // const [view, setView] = useState("grid");

  const handleViewChange = (event, newView) => {
    if (newView !== null) {
      setView(newView);
    }
  };

  return (
    <ToggleButtonGroup
      value={view}
      exclusive
      onChange={handleViewChange}
      aria-label="view toggle"
      size="small" // Makes all buttons small
    >
      <ToggleButton value="grid" aria-label="grid view" size="small">
        <Stack direction="row" spacing={0.5} alignItems="center">
          <ViewModuleIcon fontSize="small" />
          <span style={{ fontSize: "0.75rem" }}>Grid</span>
        </Stack>
      </ToggleButton>
      <ToggleButton value="list" aria-label="list view" size="small">
        <Stack direction="row" spacing={0.5} alignItems="center">
          <ViewListIcon fontSize="small" />
          <span style={{ fontSize: "0.75rem" }}>List</span>
        </Stack>
      </ToggleButton>
    </ToggleButtonGroup>
  );
};

export default ViewToggleButtons;
