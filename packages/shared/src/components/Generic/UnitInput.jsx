import React from 'react';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Box from '@mui/material/Box';
import InputAdornment from '@mui/material/InputAdornment';
import Select from '@mui/material/Select';
import { Typography } from '@mui/material';

const UnitInput = ({
    units = [],
    label = '',
    name = '',
    value = '',
    unitValue = '',
    onValueChange = () => { },
    onUnitChange = () => { },
    error = false,
    helperText = '',
    placeholder = '',
    required = false,
}) => {
    return (
        <Box>
            <Typography variant="subtitle2">
                {label} {required && <span style={{ color: "red" }}>(Required)</span>}
            </Typography>
            <TextField
                name={name}
                type="number"
                value={value}
                onChange={onValueChange}
                error={error}
                helperText={helperText}
                placeholder={placeholder}
                fullWidth
                size="small"
                sx={{ bgcolor: '#FFFFFF', pr: 0 }}
                InputProps={{
                    endAdornment: (
                        <InputAdornment position="end">
                            <Select
                                name={`${name}Unit`}
                                value={unitValue}
                                onChange={onUnitChange}
                                size="small"
                                displayEmpty
                                sx={{
                                    bgcolor: '#FFFFFF',
                                    minWidth: 60,
                                    border: 'none',
                                    paddingRight: 0,
                                    marginRight: 0,
                                    '& .MuiOutlinedInput-notchedOutline': {
                                        border: 'none',
                                    },
                                    '& .MuiSelect-select': {
                                        padding: '8.5px 0 !important',
                                        display: 'flex',
                                        alignItems: 'center',
                                    },
                                    '& .MuiSvgIcon-root': {
                                        marginRight: 0,
                                        right: 0,
                                    },
                                    '& .MuiSelect-icon': {
                                        position: 'absolute',
                                        right: 0,
                                        marginRight: 0,
                                        paddingRight: 0,
                                    },
                                }}
                            >
                                {units.map((option) => (
                                    <MenuItem key={option} value={option}>
                                        {option}
                                    </MenuItem>
                                ))}
                            </Select>
                        </InputAdornment>
                    ),
                }}
            />
        </Box>
    );
};

export default UnitInput;

// Usage Example:
// <UnitInput
//     units={['kg', 'g', 'mg']}
//     label="Weight"
//     name="weight"
//     value={formik.values.weight}
//     unitValue={formik.values.weightUnit}
//     onValueChange={formik.handleChange}
//     onUnitChange={(event) => formik.setFieldValue('weightUnit', event.target.value)}
//     error={formik.touched.weight && Boolean(formik.errors.weight)}
//     helperText={formik.touched.weight && formik.errors.weight}
//     placeholder="Enter weight"
// />