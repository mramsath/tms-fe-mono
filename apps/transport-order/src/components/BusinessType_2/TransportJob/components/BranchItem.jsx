// src/components/BranchItem.jsx
import { useDraggable } from "@dnd-kit/core";
import { Paper, Typography, Box, Chip } from "@mui/material";
import { Business, MoreHoriz } from "@mui/icons-material";

export default function BranchItem({ branch }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `branch-${branch.id}`,
    data: { type: "branch", branch },
  });

  return (
    <Paper
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      elevation={isDragging ? 6 : 2}
      sx={{
        bgcolor: "primary.main",
        color: "primary.contrastText",
        p: 1.5,
        my: 0.5,
        borderRadius: 1.5,
        cursor: "grab",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        opacity: isDragging ? 0.5 : 1,
        transform: isDragging ? "scale(1.05)" : "scale(1)",
        transition: "all 0.2s ease",
        "&:hover": {
          elevation: 4,
        },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Business fontSize="small" />
        <Typography variant="body2" fontWeight="medium">
          {branch.name}
        </Typography>
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Chip
          label={branch.itemCount}
          size="small"
          sx={{
            bgcolor: "background.paper",
            color: "primary.main",
            fontWeight: "bold",
            fontSize: "0.75rem",
          }}
        />
        <MoreHoriz fontSize="small" sx={{ opacity: 0.8 }} />
      </Box>
    </Paper>
  );
}
