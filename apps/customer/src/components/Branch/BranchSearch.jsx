import React, { useState, useEffect } from 'react';
import { TextField, InputAdornment, IconButton } from '@mui/material';
import { Search, Clear } from '@mui/icons-material';

const BranchSearch = ({ branches, onFilteredResults, placeholder = "Search branches..." }) => {
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (!searchQuery.trim()) {
            onFilteredResults(branches);
            return;
        }

        const filtered = branches.filter(branch => {
            const query = searchQuery.toLowerCase();
            return (
                // Branch name
                branch.branchName?.toLowerCase().includes(query) ||
                
                // Address fields (using addressDTO)
                branch.addressDTO?.city?.toLowerCase().includes(query) ||
                branch.addressDTO?.state?.toLowerCase().includes(query) ||
                branch.addressDTO?.street?.toLowerCase().includes(query) ||
                branch.addressDTO?.area?.toLowerCase().includes(query) ||
                branch.addressDTO?.country?.toLowerCase().includes(query) ||
                branch.addressDTO?.postalCode?.toLowerCase().includes(query) ||
                
                // Primary contact fields (using primaryContactDTO)
                branch.primaryContactDTO?.firstName?.toLowerCase().includes(query) ||
                branch.primaryContactDTO?.lastName?.toLowerCase().includes(query) ||
                branch.primaryContactDTO?.email?.toLowerCase().includes(query) ||
                branch.primaryContactDTO?.phoneNumber?.toLowerCase().includes(query) ||
                branch.primaryContactDTO?.altPhoneNumber?.toLowerCase().includes(query)
            );
        });

        onFilteredResults(filtered);
    }, [searchQuery, branches, onFilteredResults]);

    const handleClear = () => {
        setSearchQuery('');
    };

    return (
        <TextField
            fullWidth
            size="small"
            placeholder={placeholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
                startAdornment: (
                    <InputAdornment position="start">
                        <Search sx={{ color: '#666' }} />
                    </InputAdornment>
                ),
                endAdornment: searchQuery && (
                    <InputAdornment position="end">
                        <IconButton
                            size="small"
                            onClick={handleClear}
                            sx={{ padding: '4px' }}
                        >
                            <Clear sx={{ fontSize: '16px' }} />
                        </IconButton>
                    </InputAdornment>
                ),
                sx: {
                    backgroundColor: '#fff',
                    '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#e0e0e0',
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#ccc',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#2563eb',
                    },
                }
            }}
        />
    );
};

export default BranchSearch;