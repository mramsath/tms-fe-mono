import React, { useState } from "react";
import { 
  Paper, 
  Typography, 
  Box, 
  Collapse, 
  IconButton,
  Badge
} from "@mui/material";
import { ExpandMore, ExpandLess } from "@mui/icons-material";
import BranchItem from "./BranchItem";

export default function OutletCard({ outlet, availableBranches }) {
  const [isExpanded, setIsExpanded] = useState(false);

  // const outletBranches = outlet.branches.filter(branch => 
  //   availableBranches.some(available => available.id === branch.id)
  // );

  const outletBranches = outlet.transportOrderDTOS.filter(branch => 
    availableBranches.some(available => available.id === branch.id)
  );

  if (outletBranches.length === 0) {
    return null; // Don't show outlet if no branches are available
  }

  return (
    <Paper 
      elevation={1} 
      sx={{ 
        mb: 2, 
        width:'200px',
        border: '1px solid',
        borderColor: 'grey.300',
        bgcolor: 'background.paper',
        borderRadius: 2,
      }}
    >
      <Box
        onClick={() => setIsExpanded(!isExpanded)}
        sx={{
          p: 2,
          cursor: "pointer",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          // Prevent text selection
          userSelect: "none",
          WebkitUserSelect: "none",
          MozUserSelect: "none",
          msUserSelect: "none",
          "&:hover": {
            bgcolor: "grey.50",
          },
        }}
      >
        <Typography variant="subtitle1" fontWeight="medium">
          {outlet.name || outlet.locationName}
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Badge badgeContent={outletBranches.length} color="primary" />
          <IconButton size="small">
            {isExpanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </Box>
      </Box>
      
      <Collapse in={isExpanded}>
        <Box sx={{ pl: 1, pr: 1, pb: 2 }}>
          {outletBranches.map((branch) => (
            <BranchItem key={branch.id} branch={branch} />
          ))}
        </Box>
      </Collapse>
    </Paper>
  );
}