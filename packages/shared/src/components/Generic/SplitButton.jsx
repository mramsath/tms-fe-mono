import React, { useRef, useState } from 'react';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

const SplitButton = ({ label, onLabelClick, onArrowClick }) => {
  return (
    <div
      style={{
        display: 'inline-flex',
        position: 'relative',
        borderRadius: 6,
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        overflow: 'visible',
      }}
    >
      {/* Main Button */}
      <button
        onClick={onLabelClick}
        style={{
          background: '#1976d2',
          color: '#fff',
          fontWeight: 600,
          padding: '8px 20px',
          border: 'none',
          borderRadius: '6px 0 0 6px',
          cursor: 'pointer',
          outline: 'none',
          fontSize: '15px',
          transition: 'background 0.2s',
          height: '38px',
        }}
        onMouseOver={(e) => (e.currentTarget.style.background = '#1565c0')}
        onMouseOut={(e) => (e.currentTarget.style.background = '#1976d2')}
      >
        {label}
      </button>

      {/* Dropdown Toggle */}
      <button
        onClick={onArrowClick}
        style={{
          background: '#1976d2',
          color: '#fff',
          padding: '8px 12px',
          border: 'none',
          borderLeft: '1px solid #1565c0',
          borderRadius: '0 6px 6px 0',
          cursor: 'pointer',
          outline: 'none',
          fontSize: '15px',
          transition: 'background 0.2s',
          display: 'flex',
          alignItems: 'center',
        }}
        onMouseOver={(e) => (e.currentTarget.style.background = '#1565c0')}
        onMouseOut={(e) => (e.currentTarget.style.background = '#1976d2')}
      >
        <KeyboardArrowDownIcon style={{ width: 20, height: 20 }} />
      </button>
    </div>
  );
};

export default SplitButton;
