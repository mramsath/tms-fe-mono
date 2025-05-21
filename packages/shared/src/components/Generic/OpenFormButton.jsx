import React from "react";
import { Button, useMediaQuery } from "@mui/material";
import AddIcon from '@mui/icons-material/Add';

const OpenFormButton = ({
    label,
    onClick,
    disabled = false,
    backgroundColor = "#313131",
    color = "#ffffff",
    fontSize = { xs: "9px", md: "12px" },
    endIcon = <AddIcon/>,
    sx = {},
}) => {
    const isXs = useMediaQuery("(max-width: 900px)"); // Check if the screen size is xs

    return (
        <Button
            variant="contained"
            onClick={onClick}
            disabled={disabled}
            sx={{
                backgroundColor: disabled ? "#d3d3d3" : backgroundColor,
                color: color,
                fontSize: fontSize,
                ...sx,
            }}
            endIcon={isXs ? null : endIcon}
        >
            {isXs ? endIcon : label} {/* Show only the icon if screen size is xs */}
        </Button>
    );
};

export default OpenFormButton;