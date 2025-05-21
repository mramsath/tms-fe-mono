import { Box } from '@mui/material';
import React, { useState } from 'react';

const EntityCard = ({ entity, setShowBranchesPage, setSelectedId }) => {

  const handleViewBranches = () => {
    setShowBranchesPage(true);
    setSelectedId(entity.id);
  };

  

  return (
    <Box
      sx={{
        width: { xs: '100%', sm: '48%', md: '25%', lg: '20%' },
        height: '206px',
        borderRadius: '8px',
        backgroundColor: '#FFFFFF',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      <img
        src={entity.imageSrc}
        alt={entity.name}
        style={{ width: 60, height: 60, borderRadius: '10px', objectFit: 'cover' }}
      />
      <div>
        <div style={{ fontSize: 12, fontWeight: 400, color: '#444' }}>{entity.name}</div>
        <a
          href="#"
          style={{ color: '#2563eb', fontSize: 13, textDecoration: 'none', fontWeight: 500 }}
        >
          {entity.branchesCount} branches
        </a>
      </div>
      <button
        onClick={handleViewBranches}
        style={{
          width: '100%',
          height: '42px',
          background: '#232323',
          color: '#fff',
          border: 'none',
          borderRadius: '8px',
          fontSize: 15,
          fontWeight: 500,
          cursor: 'pointer',
        }}
      >
        View Branches
      </button>
    </Box>
  );
};

export default EntityCard;
