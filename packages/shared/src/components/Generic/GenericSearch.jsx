import React, { useState } from 'react';
import { TextField, InputAdornment, Box } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

const GenericSearch = ({ data, onSearch, placeholder = 'Search' }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const handleSearch = (term) => {
        setSearchTerm(term);

        const filteredData = data.filter((item) => {
            return searchInObject(item, term.toLowerCase());
        });

        onSearch(filteredData);
    };

    const searchInObject = (obj, term) => {
        for (const key in obj) {
            if (typeof obj[key] === 'object' && obj[key] !== null) {
                if (searchInObject(obj[key], term)) {
                    return true;
                }
            } else if (
                obj[key]?.toString().toLowerCase().includes(term)
            ) {
                return true;
            }
        }
        return false;
    };

    return (
        <Box display="flex" alignItems="center" width="100%" gap="0" sx={{ flex: 1 }}>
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
                        borderRight: 'none',
                    },
                }}
                sx={{
                    width: { xs: '70%', md: '90%' },
                    '& .MuiOutlinedInput-root': {
                        '& fieldset': {
                            borderTopRightRadius: 0,
                            borderBottomRightRadius: 0,
                            borderRight: 'none',
                        },
                        '&:hover fieldset': {
                            borderRight: 'none',
                        },
                        '&.Mui-focused fieldset': {
                            borderRight: 'none',
                        },
                    },
                }}
            />
            <Box
                sx={{
                    width: { xs: '30%', md: '10%' },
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
            >
                <svg width="36" height="38" viewBox="0 0 36 38" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M0 4C0 1.79086 1.79086 0 4 0H32C34.2091 0 36 1.79086 36 4V34C36 36.2091 34.2091 38 32 38H4C1.79086 38 0 36.2091 0 34V4Z" fill="#313131" />
                    <path d="M14.259 20.9375C13.7668 20.9375 13.384 21.3477 13.384 21.8125C13.384 22.3047 13.7668 22.6875 14.259 22.6875C14.7239 22.6875 15.134 22.3047 15.134 21.8125C15.134 21.3477 14.7239 20.9375 14.259 20.9375ZM16.3372 21.1562H25.4153C25.7708 21.1562 26.0715 21.457 26.0715 21.8125C26.0715 22.1953 25.7708 22.4688 25.4153 22.4688H16.3372C16.0637 23.3711 15.2161 24 14.259 24C13.0286 24 12.0715 23.043 12.0715 21.8125C12.0715 20.6094 13.0286 19.625 14.259 19.625C15.2161 19.625 16.0637 20.2812 16.3372 21.1562ZM23.009 15.6875C23.009 16.1797 23.3918 16.5625 23.884 16.5625C24.3489 16.5625 24.759 16.1797 24.759 15.6875C24.759 15.2227 24.3489 14.8125 23.884 14.8125C23.3918 14.8125 23.009 15.2227 23.009 15.6875ZM21.7786 15.0312C22.052 14.1562 22.8997 13.5 23.884 13.5C25.0872 13.5 26.0715 14.4844 26.0715 15.6875C26.0715 16.918 25.0872 17.875 23.884 17.875C22.8997 17.875 22.052 17.2461 21.7786 16.3438H12.7278C12.345 16.3438 12.0715 16.0703 12.0715 15.6875C12.0715 15.332 12.345 15.0312 12.7278 15.0312H21.7786Z" fill="white" />
                </svg>
            </Box>
        </Box>
    );
};

export default GenericSearch;


// import React, { useState } from 'react';
// import { TextField, InputAdornment, Box, Select, MenuItem } from '@mui/material';
// import SearchIcon from '@mui/icons-material/Search';

// const GenericSearch = ({ data, onSearch, placeholder = 'Search', isMobile }) => {
//     const [searchTerm, setSearchTerm] = useState('');
//     const [selectedField, setSelectedField] = useState(''); // State for selected field

//     const handleSearch = (term) => {
//         setSearchTerm(term);

//         const filteredData = data.filter((item) => {
//             if (selectedField) {
//                 // Search only in the selected field
//                 return item[selectedField]?.toString().toLowerCase().includes(term.toLowerCase());
//             }
//             return false; // No field selected
//         });

//         onSearch(filteredData);
//     };

//     const handleFieldChange = (field) => {
//         setSelectedField(field);
//         setSearchTerm(''); // Clear search term when field changes
//         onSearch(data); // Reset the search results
//     };

//     // Extract all field names from the data (assuming all objects have the same structure)
//     const fieldOptions = data.length > 0 ? Object.keys(data[0]) : [];

//     return (
//         <Box display="flex" alignItems="center" width={isMobile ? '50%' : 'auto'} gap="8px">
//             {/* Dropdown for selecting the field */}
//             <Select
//                 value={selectedField}
//                 onChange={(e) => handleFieldChange(e.target.value)}
//                 displayEmpty
//                 size="small"
//                 sx={{
//                     width: isMobile ? '30%' : '150px',
//                     backgroundColor: '#ffffff',
//                     color: '#6c757d',
//                     borderRadius: '4px',
//                 }}
//             >
//                 <MenuItem value="" disabled>
//                     Select Field
//                 </MenuItem>
//                 {fieldOptions.map((field) => (
//                     <MenuItem key={field} value={field}>
//                         {field}
//                     </MenuItem>
//                 ))}
//             </Select>

//             {/* Search input */}
//             <TextField
//                 size="small"
//                 placeholder={placeholder}
//                 value={searchTerm}
//                 onChange={(e) => handleSearch(e.target.value)}
//                 InputProps={{
//                     startAdornment: isMobile ? '' : (
//                         <InputAdornment position="start">
//                             <SearchIcon style={{ color: '#6c757d' }} />
//                         </InputAdornment>
//                     ),
//                     style: {
//                         backgroundColor: '#ffffff',
//                         color: '#6c757d',
//                         borderTopRightRadius: 0,
//                         borderBottomRightRadius: 0,
//                         borderRight: 'none',
//                     },
//                 }}
//                 sx={{
//                     width: isMobile ? '70%' : '300px',
//                     '& .MuiOutlinedInput-root': {
//                         '& fieldset': {
//                             borderTopRightRadius: 0,
//                             borderBottomRightRadius: 0,
//                             borderRight: 'none',
//                         },
//                         '&:hover fieldset': {
//                             borderRight: 'none',
//                         },
//                         '&.Mui-focused fieldset': {
//                             borderRight: 'none',
//                         },
//                     },
//                 }}
//             />

//             {/* Search button */}
//             <Box
//                 sx={{
//                     width: isMobile ? '30%' : '40px',
//                     height: '40px',
//                     display: 'flex',
//                     alignItems: 'center',
//                     justifyContent: 'center',
//                     backgroundColor: '#313131',
//                     borderTopRightRadius: '4px',
//                     borderBottomRightRadius: '4px',
//                     padding: '0 8px',
//                     cursor: 'pointer',
//                     '&:hover': {
//                         backgroundColor: '#424242',
//                     },
//                 }}
//             >
//                 <svg width="36" height="38" viewBox="0 0 36 38" fill="none" xmlns="http://www.w3.org/2000/svg">
//                     <path d="M0 4C0 1.79086 1.79086 0 4 0H32C34.2091 0 36 1.79086 36 4V34C36 36.2091 34.2091 38 32 38H4C1.79086 38 0 36.2091 0 34V4Z" fill="#313131" />
//                     <path d="M14.259 20.9375C13.7668 20.9375 13.384 21.3477 13.384 21.8125C13.384 22.3047 13.7668 22.6875 14.259 22.6875C14.7239 22.6875 15.134 22.3047 15.134 21.8125C15.134 21.3477 14.7239 20.9375 14.259 20.9375ZM16.3372 21.1562H25.4153C25.7708 21.1562 26.0715 21.457 26.0715 21.8125C26.0715 22.1953 25.7708 22.4688 25.4153 22.4688H16.3372C16.0637 23.3711 15.2161 24 14.259 24C13.0286 24 12.0715 23.043 12.0715 21.8125C12.0715 20.6094 13.0286 19.625 14.259 19.625C15.2161 19.625 16.0637 20.2812 16.3372 21.1562ZM23.009 15.6875C23.009 16.1797 23.3918 16.5625 23.884 16.5625C24.3489 16.5625 24.759 16.1797 24.759 15.6875C24.759 15.2227 24.3489 14.8125 23.884 14.8125C23.3918 14.8125 23.009 15.2227 23.009 15.6875ZM21.7786 15.0312C22.052 14.1562 22.8997 13.5 23.884 13.5C25.0872 13.5 26.0715 14.4844 26.0715 15.6875C26.0715 16.918 25.0872 17.875 23.884 17.875C22.8997 17.875 22.052 17.2461 21.7786 16.3438H12.7278C12.345 16.3438 12.0715 16.0703 12.0715 15.6875C12.0715 15.332 12.345 15.0312 12.7278 15.0312H21.7786Z" fill="white" />
//                 </svg>
//             </Box>
//         </Box>
//     );
// };

// export default GenericSearch;