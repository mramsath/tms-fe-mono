import React from 'react';
import { Autocomplete, TextField, Typography, Chip } from '@mui/material';

const AutocompleteMultiple = ({
    label,
    name,
    options = [],
    value = [],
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
    limitTags = 3,
    ...props
}) => {
    // Default getOptionLabel function that uses the labelKey
    const defaultGetOptionLabel = (option) => {
        if (typeof option === 'string') return option;
        return option[labelKey] || '';
    };

    const finalGetOptionLabel = getOptionLabel || defaultGetOptionLabel;

    // Convert value array to selected options
    const selectedOptions = value.map(val => {
        if (typeof val === 'string') {
            return options.find(option => 
                typeof option === 'string' ? option === val : option[valueKey] === val
            ) || val;
        }
        return options.find(option => option[valueKey] === val) || val;
    }).filter(Boolean);

    return (
        <div>
            <Typography variant="subtitle2">
                {label} {required && <span style={{ color: "red" }}>*</span>}
            </Typography>
            <Autocomplete
                multiple
                options={options}
                getOptionLabel={finalGetOptionLabel}
                value={selectedOptions}
                onChange={(event, newValue) => {
                    if (onChange) {
                        const values = newValue.map(item => {
                            if (typeof item === 'string') return item;
                            return item[valueKey];
                        });
                        onChange(event, values);
                    }
                }}
                onBlur={onBlur}
                renderOption={renderOption}
                renderTags={(tagValue, getTagProps) =>
                    tagValue.map((option, index) => (
                        <Chip
                            variant="outlined"
                            label={finalGetOptionLabel(option)}
                            size="small"
                            {...getTagProps({ index })}
                            key={index}
                        />
                    ))
                }
                limitTags={limitTags}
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

export default AutocompleteMultiple;