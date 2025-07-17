// src/components/BranchItem.jsx
import { useDraggable } from '@dnd-kit/core';
import { Paper, Typography, Box, Chip } from '@mui/material';
import { Business, DragIndicator } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

export default function BranchItem({ branch }) {
  const { t } = useTranslation('transportOrder');
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `branch-${branch.id}`,
    data: { type: 'branch', branch },
  });

  return (
    <Paper
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      elevation={0} // Remove default elevation
      sx={{
        width: '250px',
        bgcolor: 'primary.main',
        color: 'primary.contrastText',
        p: 1,
        my: 0.5,
        borderRadius: 1.5,
        cursor: 'grab',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        opacity: isDragging ? 0.5 : 1,
        transform: isDragging ? 'scale(1.05)' : 'scale(1)',
        transition: 'all 0.2s ease',
        border: '1px solid rgb(255, 255, 255)',
        boxShadow: (theme) => `1px 1px 1.8px 0px ${theme.palette.primary.main}`,
        // Prevent text selection
        userSelect: 'none',
        WebkitUserSelect: 'none',
        MozUserSelect: 'none',
        msUserSelect: 'none',
        '&:hover': {
          borderColor: 'secondary.main',
          boxShadow: (theme) => `2px 2px 3px 0px ${theme.palette.primary.main}`, // Enhanced shadow on hover
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Business fontSize="small" />
        <Typography variant="body2" fontWeight="medium">
          {branch.name}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Chip
          label={branch.itemCount}
          size="small"
          sx={{
            bgcolor: 'background.paper',
            color: 'primary.main',
            fontWeight: 'bold',
            fontSize: '0.75rem',
          }}
        />
        <DragIndicator fontSize="small" sx={{ opacity: 0.8 }} />
      </Box>
    </Paper>
  );
}
