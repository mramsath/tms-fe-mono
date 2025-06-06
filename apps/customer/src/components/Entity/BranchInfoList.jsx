import React from 'react';
import { Box, Chip } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

const BranchInfoList = ({ branches, onDelete }) => (
  <Box mt={2} display="flex" flexDirection="column" gap={1}>
    {branches.map((branch, idx) => (
      <Box key={idx} display="flex" alignItems="center" gap={1}>
        <Chip
          label={branch.branchName}
          sx={{ bgcolor: '#DDEDFF', fontWeight: 'bold' }}
          onDelete={() => onDelete(idx)}
          deleteIcon={
            <CloseIcon
              fontSize="small"
              sx={{ color: 'white ', bgcolor: '#1976d2', borderRadius: '50%' }}
            />
          }
        />
      </Box>
    ))}
  </Box>
);

export default BranchInfoList;
