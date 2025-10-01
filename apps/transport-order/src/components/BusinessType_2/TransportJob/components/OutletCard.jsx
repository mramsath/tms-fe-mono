import React, { useState } from "react";
import { 
  Paper, 
  Typography, 
  Box, 
  Collapse, 
  IconButton,
  Badge,
  Tooltip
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

  // Create tooltip content with delivery dates
  const getTooltipContent = () => {
    const deliveryDates = outletTransportOrders
      .map(order => order.deliveryDateFrom)
      .filter(date => date)
      .map(date => new Date(date).toLocaleDateString())
      .filter((date, index, arr) => arr.indexOf(date) === index) // Remove duplicates
      .sort();
    
    if (deliveryDates.length === 0) {
      return "No delivery dates available";
    }
    
    return (
      <Box>
        <Typography variant="caption" sx={{ fontWeight: 'bold', display: 'block' }}>
          Delivery Date:
        </Typography>
        {deliveryDates.map((date, index) => (
          <Typography key={index} variant="caption" sx={{ display: 'block' }}>
            {date}
          </Typography>
        ))}
      </Box>
    );
  };

  return (
    <Tooltip 
      title={getTooltipContent()} 
      placement="right"
      arrow
      enterDelay={500}
    >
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
    </Tooltip>
  );
}