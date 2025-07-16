import React from "react";
import { 
  Paper, 
  Typography, 
  Box
} from "@mui/material";
import OutletCard from "./OutletCard";

export default function OutletsSection({ outlets, availableBranches }) {
  return (
    <Paper elevation={2} sx={{ flex: 0.6, p: 2 }}>
      <Typography variant="h5" gutterBottom>
        Outlets & Branches
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Drag branches to assign them to vehicle routes
      </Typography>
      <Box sx={{ maxHeight: "60vh", overflowY: "auto" }}>
        {outlets.map((outlet) => (
          <OutletCard 
            key={outlet.id} 
            outlet={outlet} 
            availableBranches={availableBranches}
          />
        ))}
      </Box>
    </Paper>
  );
}