import React, { useRef, useState } from 'react';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

const SplitButton = ({ label, onLabelClick, onDataParsed }) => {
  const fileInputRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  const handleNavigate = () => {
    // Implement navigation logic here, e.g. useNavigate or window.location
  };

  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      // XLSX logic here if needed
      // ...
      if (onDataParsed) onDataParsed([]); // Dummy callback
    };
    reader.readAsArrayBuffer(file);
  };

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
        }}
        onMouseOver={(e) => (e.currentTarget.style.background = '#1565c0')}
        onMouseOut={(e) => (e.currentTarget.style.background = '#1976d2')}
      >
        {label}
      </button>

      {/* Dropdown Toggle */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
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

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: '100%',
            marginTop: 4,
            width: 140,
            background: '#fff',
            border: '1px solid #e0e0e0',
            borderRadius: 6,
            boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
            zIndex: 10,
          }}
        >
          <button
            onClick={() => {
              setIsOpen(false);
              fileInputRef.current?.click();
            }}
            style={{
              width: '100%',
              textAlign: 'left',
              padding: '10px 16px',
              background: 'none',
              border: 'none',
              fontSize: '14px',
              color: '#333',
              cursor: 'pointer',
              borderRadius: '6px',
              transition: 'background 0.2s',
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = '#f5f5f5')}
            onMouseOut={(e) => (e.currentTarget.style.background = 'none')}
          >
            Bulk Upload
          </button>
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx, .xls, .csv"
        onChange={handleFileUpload}
        style={{ display: 'none' }}
      />
    </div>
  );
};

export default SplitButton;
