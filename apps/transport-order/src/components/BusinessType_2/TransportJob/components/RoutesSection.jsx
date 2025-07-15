import React from "react";
import { Grid, Typography, Paper, Box } from "@mui/material";
import RouteCard from "./RouteCard";

export default function RoutesSection({ routes, onRemoveBranch }) {
  return (
    <Paper elevation={2} sx={{ flex: 2.4, p: 2 }}>
      <Typography variant="h5" gutterBottom>
        Vehicle Routes
      </Typography>
      <Grid container spacing={3} sx={{ maxHeight: "65vh", overflowY: "auto" }}>
        {routes.map((route) => (
          <Grid item xs={12} md={6} key={route.id}>
            <RouteCard
              route={route}
              onRemoveBranch={onRemoveBranch}
              showVehicleRemove={false}
            />
          </Grid>
        ))}
      </Grid>
    </Paper>
  );
}