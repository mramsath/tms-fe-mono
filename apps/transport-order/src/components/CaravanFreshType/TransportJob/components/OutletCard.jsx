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
import { getTenantColors } from '@tms/shared';

export default function OutletCard({ outlet, availableTransportOrders, userEmail, selectedDate }) {
  const tenantColors = getTenantColors(userEmail);
  const [isExpanded, setIsExpanded] = useState(false);

  console.log({availableTransportOrders});
  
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
          border: `1px solid ${tenantColors.borderLight}`,
          bgcolor: tenantColors.cardBackground,
          borderRadius: '12px',
          boxShadow: `0 2px 8px ${tenantColors.shadow}`,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: `0 4px 16px ${tenantColors.shadow}`,
            borderColor: tenantColors.primary,
          },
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
          transition: 'background-color 0.3s ease',
          "&:hover": {
            bgcolor: tenantColors.hover,
          },
        }}
      >
        <Typography 
          variant="body2"
          sx={{
            color: tenantColors.textPrimary,
            transition: 'color 0.3s ease'
          }}
        >
          {outlet.name || (outlet.locationName !== undefined && outlet.locationName !== null ? `G ${String(Number(outlet.locationName) + 1).padStart(2, '0')}` : 'Unknown Location')}
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Badge 
            badgeContent={outletTransportOrders.length} 
            sx={{
              '& .MuiBadge-badge': {
                backgroundColor: tenantColors.primary,
                color: 'white',
                transition: 'background-color 0.3s ease'
              }
            }}
          />
          <IconButton 
            size="small"
            sx={{
              color: tenantColors.primary,
              transition: 'color 0.3s ease',
              '&:hover': {
                backgroundColor: tenantColors.hover,
              }
            }}
          >
            {isExpanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </Box>
      </Box>
      
      <Collapse in={isExpanded}>
        <Box sx={{ pl: 1, pr: 1, pb: 2 }}>
          {outletTransportOrders.map((transportOrder) => (
            <TransportOrderItem 
              key={transportOrder.id} 
              transportOrder={transportOrder} 
              selectedDate={selectedDate}
            />
          ))}
        </Box>
      </Collapse>
    </Paper>
  );
}