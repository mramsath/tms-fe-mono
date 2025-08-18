import React, { useState, useCallback } from "react";
import { IconButton, Menu, MenuItem } from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";

const ThreeDotMenu = ({ options = [], color = "#555555" }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleOptionClick = useCallback((action) => {
    if (action) action();
    handleMenuClose(); // Always close after action
  }, []);

  return (
    <>
      <IconButton
        sx={{
          color: color,
          padding: 0,
          width: "fit-content",
          height: "fit-content",
        }}
        onClick={handleMenuOpen}
      >
        <MoreVertIcon />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
      >
        {options.map((option, index) => {
          const { label, action, disabled = false, icon } = option;
          return (
            <MenuItem key={index} onClick={() => handleOptionClick(action)} disabled={disabled}>
              {icon && <span style={{ marginRight: 8 }}>{icon}</span>}
              {label}
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
};

export default ThreeDotMenu;
