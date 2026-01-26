import React, { useState, useEffect, useRef } from 'react';
import { TextField, InputAdornment, Box } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import TuneIcon from '@mui/icons-material/Tune';

const GenericSearch = ({
  onSearch,
  placeholder = 'Search',
  value = '',
  isMobile,
  onFilterClick, // <-- Add this prop
  width = '100%',
  debounceMs = 500,
}) => {
  const [searchTerm, setSearchTerm] = useState(value);
  const debounceRef = useRef(null);

  // Sync with external value prop
  useEffect(() => {
    setSearchTerm(value);
  }, [value]);

  // Debounce calling onSearch to avoid firing on every keystroke
  useEffect(() => {
    if (debounceMs === 0) {
      onSearch(searchTerm);
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onSearch(searchTerm);
      debounceRef.current = null;
    }, debounceMs);
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
    };
  }, [searchTerm, debounceMs, onSearch]);

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  return (
    <Box
      display="flex"
      alignItems="center"
      width={width}
      gap="0"
      sx={{ flex: 1 }}
    >
      <TextField
        size="small"
        placeholder={placeholder}
        value={searchTerm}
        onChange={(e) => handleSearch(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon style={{ color: '#6c757d' }} />
            </InputAdornment>
          ),
          style: {
            backgroundColor: '#ffffff',
            color: '#6c757d',
            borderTopRightRadius: 0,
            borderBottomRightRadius: 0,
            // borderRight: 'none',
          },
        }}
        sx={{
          width: { xs: '90%', md: '90%' },
          '& .MuiOutlinedInput-root': {
            '& fieldset': {
              borderTopRightRadius: 0,
              borderBottomRightRadius: 0,
              // borderRight: 'none',
            },
            '&:hover fieldset': {
              // borderRight: 'none',
            },
            '&.Mui-focused fieldset': {
              borderRight: 'none',
            },
          },
        }}
      />
      <Box
        sx={{
          width: { xs: '40px', md: '40px' },
          height: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#313131',
          borderTopRightRadius: '4px',
          borderBottomRightRadius: '4px',
          padding: '0 8px',
          cursor: 'pointer',
          '&:hover': {
            backgroundColor: '#424242',
          },
        }}
        onClick={onFilterClick} // <-- Call parent handler
      >
        <TuneIcon
          sx={{
            color: 'white',
            fontSize: { xs: '20px', md: '24px' },
          }}
        />
      </Box>
    </Box>
  );
};

export default GenericSearch;
