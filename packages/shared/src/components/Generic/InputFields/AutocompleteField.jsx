import React from 'react';
import { Autocomplete, TextField, Typography } from '@mui/material';

const AutocompleteField = ({
    label,
    name,
    options = [],
    value,
    onChange,
    onBlur,
    error,
    helperText,
    required = false,
    placeholder,
    size = 'small',
    fullWidth = true,
    getOptionLabel,
    renderOption,
    labelKey = 'label',
    valueKey = 'value',
    noOptionsText = 'No options', // Add this prop
    ...props
}) => {
    // Default getOptionLabel function that uses the labelKey
    const defaultGetOptionLabel = (option) => {
        if (typeof option === 'string') return option;
        return option[labelKey] || '';
    };

    const finalGetOptionLabel = getOptionLabel || defaultGetOptionLabel;

    return (
        <div>
            <Typography variant="subtitle2">
                {label} {required && <span style={{ color: "red" }}>(Required)</span>}
            </Typography>
            <Autocomplete
                options={options}
                getOptionLabel={finalGetOptionLabel}
                noOptionsText={noOptionsText} // Use the prop
                value={options.find(option => {
                    if (typeof option === 'string') return option === value;
                    return option[valueKey] === value;
                }) || null}
                onChange={(event, newValue) => {
                    if (onChange) {
                        if (!newValue) {
                            onChange(event, '');
                        } else if (typeof newValue === 'string') {
                            onChange(event, newValue);
                        } else {
                            onChange(event, newValue[valueKey]);
                        }
                    }
                }}
                onBlur={onBlur}
                renderOption={renderOption}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        name={name}
                        placeholder={placeholder}
                        size={size}
                        fullWidth={fullWidth}
                        error={error}
                        helperText={helperText}
                    />
                )}
                {...props}
            />
        </div>
    );
};

export default AutocompleteField;