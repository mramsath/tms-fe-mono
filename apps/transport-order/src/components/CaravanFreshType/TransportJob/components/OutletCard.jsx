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
import TransportOrderItem from "./TransportOrderItem";

export default function OutletCard({ outlet, availableTransportOrders }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const outletTransportOrders = outlet.transportOrderDTOS.filter(transportOrder => 
    availableTransportOrders.some(available => available.id === transportOrder.id)
  );

  if (outletTransportOrders.length === 0) {
    return null; // Don't show outlet if no transport orders are available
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
          <Badge badgeContent={outletTransportOrders.length} color="primary" />
          <IconButton size="small">
            {isExpanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </Box>
      </Box>
      
      <Collapse in={isExpanded}>
        <Box sx={{ pl: 1, pr: 1, pb: 2 }}>
          {outletTransportOrders.map((transportOrder) => (
            <TransportOrderItem key={transportOrder.id} transportOrder={transportOrder} />
          ))}
        </Box>
      </Collapse>
    </Paper>
  );
}