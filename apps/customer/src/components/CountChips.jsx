import React, { useState, useMemo } from "react";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import { getSimpleColors } from '../utils/simpleTheme';

export default function CountChips({ customerData, activeChip, setActiveChip, userEmail }) {
  const themeColors = getSimpleColors(userEmail);
  const data = useMemo(() => {
    const activeCount = customerData.filter((c) => c.isActive).length;
    const inactiveCount = customerData.filter((c) => !c.isActive).length;
    const allCount = customerData.length;

    return [
      { label: "All", count: allCount },
      { label: "Active", count: activeCount },
      { label: "Inactive", count: inactiveCount },
    ];
  }, [customerData]);

  const handleClick = (label) => {
    setActiveChip(label);
  };

  return (
    <Stack direction="row" spacing={2}>
      {data.map((item, index) => (
        <Chip
          key={index}
          onClick={() => handleClick(item.label)}
          label={
            <Box display="flex" alignItems="center" gap={1}>
              <span>{item.label}</span>
              <Box 
                px={1} 
                py={0.3} 
                borderRadius="999px" 
                bgcolor={themeColors.primary} 
                color="#fff" 
                fontSize="0.75rem"
              >
                {item.count}
              </Box>
            </Box>
          }
          sx={{
            backgroundColor: activeChip === item.label ? themeColors.hover : "transparent",
            border: `2px solid ${themeColors.primary}`,
            color: themeColors.primary,
            "&:hover": {
              backgroundColor: themeColors.hover,
            },
          }}
        />
      ))}
    </Stack>
  );
}
