import React from 'react';
import {
  Box,
  FormControl,
  FormControlLabel,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  TextField,
  Typography,
} from '@mui/material';

const SetupParameterField = ({ definition, value, onChange, disabled = false }) => {
  const { label, type, helperText, options = [] } = definition;

  if (type === 'boolean') {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 0.5,
          py: 1.5,
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <FormControlLabel
          control={
            <Switch
              checked={Boolean(value)}
              onChange={(event) => onChange(definition.key, event.target.checked)}
              disabled={disabled}
            />
          }
          label={
            <Box>
              <Typography variant="body1" fontWeight={600}>
                {label}
              </Typography>
              {helperText && (
                <Typography variant="body2" color="text.secondary">
                  {helperText}
                </Typography>
              )}
            </Box>
          }
          sx={{ alignItems: 'flex-start', ml: 0 }}
        />
      </Box>
    );
  }

  if (type === 'password') {
    return (
      <Box sx={{ py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
        <TextField
          fullWidth
          type="password"
          label={label}
          value={value ?? ''}
          onChange={(event) => onChange(definition.key, event.target.value)}
          helperText={helperText}
          disabled={disabled}
          autoComplete="off"
        />
      </Box>
    );
  }

  if (type === 'select') {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          py: 1.5,
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <FormControl fullWidth disabled={disabled}>
          <InputLabel id={`${definition.key}-label`}>{label}</InputLabel>
          <Select
            labelId={`${definition.key}-label`}
            label={label}
            value={value ?? ''}
            onChange={(event) => onChange(definition.key, event.target.value)}
          >
            {options.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
          {helperText && <FormHelperText>{helperText}</FormHelperText>}
        </FormControl>
        {options
          .filter((option) => option.value === value && option.description)
          .map((option) => (
            <Typography key={option.value} variant="body2" color="text.secondary">
              {option.description}
            </Typography>
          ))}
      </Box>
    );
  }

  return (
    <Box sx={{ py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
      <TextField
        fullWidth
        label={label}
        value={value ?? ''}
        onChange={(event) => onChange(definition.key, event.target.value)}
        helperText={helperText}
        disabled={disabled}
      />
    </Box>
  );
};

export default SetupParameterField;
