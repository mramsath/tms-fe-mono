// src/components/RouteCard.jsx
import { useDroppable } from "@dnd-kit/core";
import { 
  Paper, 
  Typography, 
  Box, 
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  LinearProgress
} from "@mui/material";
import { Close } from "@mui/icons-material";

export default function RouteCard({ route, onRemoveBranch }) {
  const { setNodeRef, isOver } = useDroppable({ id: route.id });

  // Safety check for vehicle
  if (!route.vehicle) {
    return (
      <Paper sx={{ p: 2, minHeight: 200 }}>
        <Typography variant="h6">{route.routeName}</Typography>
        <Typography variant="body2" color="error">No vehicle assigned</Typography>
      </Paper>
    );
  }

  const totalItems = route.branches.reduce((sum, branch) => sum + branch.itemCount, 0);
  const capacity = route.vehicle.capacity;
  const filledPercentage = (totalItems / capacity) * 100;
  const availableSpace = capacity - totalItems;

  const getCapacityColor = () => {
    if (filledPercentage >= 100) return "error";
    if (filledPercentage >= 80) return "warning";
    return "success";
  };

  return (
    <Paper
      ref={setNodeRef}
      elevation={isOver ? 8 : 3}
      sx={{
        border: 2,
        // borderStyle: "dashed",
        borderColor: isOver ? "primary.main" : "grey.300",
        bgcolor: isOver ? "primary.light" : "background.paper",
        p: 1.5,
        width: 310,
        height: 380,
        borderRadius: 2,
        position: "relative",
        transition: "all 0.2s ease",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Typography variant="h6" component="h4">
          {route.routeName}
        </Typography>
      </Box>

      <Divider sx={{ mb: 2 }} />

      {/* Vehicle Section */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
        <Typography variant="subtitle2" fontWeight="bold">
          Vehicle:
        </Typography>
        <Chip 
          label={`🚐 ${route.vehicle.name}`}
          variant="outlined"
          size="small"
        />
      </Box>

      {/* Capacity Section */}
      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
          <Typography variant="subtitle2" fontWeight="bold">
            Capacity:
          </Typography>
          <Typography variant="body2" color={getCapacityColor()}>
            {totalItems}/{capacity} items
          </Typography>
        </Box>
        <LinearProgress 
          variant="determinate" 
          value={Math.min(filledPercentage, 100)}
          color={getCapacityColor()}
          sx={{ height: 8, borderRadius: 1 }}
        />
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: "block" }}>
          Available: {availableSpace} items
        </Typography>
      </Box>

      {/* Branches Section */}
      <Box sx={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
        <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
          Branches ({route.branches.length}):
        </Typography>
        {route.branches.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ fontStyle: "italic" }}>
            Drop branches here to assign
          </Typography>
        ) : (
          <Box sx={{ 
            flex: 1, 
            overflow: "hidden",
            maxHeight: route.branches.length > 3 ? "120px" : "auto"
          }}>
            <List 
              dense 
              sx={{ 
                overflowY: route.branches.length > 3 ? "auto" : "visible",
                maxHeight: "100%",
                "&::-webkit-scrollbar": {
                  width: "6px",
                },
                "&::-webkit-scrollbar-track": {
                  background: "#f1f1f1",
                  borderRadius: "3px",
                },
                "&::-webkit-scrollbar-thumb": {
                  background: "#c1c1c1",
                  borderRadius: "3px",
                },
                "&::-webkit-scrollbar-thumb:hover": {
                  background: "#a8a8a8",
                },
              }}
            >
              {route.branches.map((branch) => (
                <ListItem key={branch.id} sx={{ pl: 0, py: 0.5 }}>
                  <ListItemText 
                    primary={
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <span>🏢</span>
                        <Typography variant="body2">{branch.name}</Typography>
                        <Chip 
                          label={branch.itemCount}
                          size="small"
                          variant="outlined"
                          color="primary"
                          sx={{ ml: 1 }}
                        />
                      </Box>
                    }
                  />
                  <ListItemSecondaryAction>
                    <IconButton
                      edge="end"
                      size="small"
                      color="error"
                      onClick={() => onRemoveBranch(route.id, branch.id)}
                    >
                      <Close fontSize="small" />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          </Box>
        )}
      </Box>
    </Paper>
  );
}
