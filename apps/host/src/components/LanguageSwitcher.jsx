import React from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import LanguageIcon from '@mui/icons-material/Language';
import Tooltip from '@mui/material/Tooltip';

const LanguageSwitcher = () => {
  const { i18n, t } = useTranslation();

  const changeLanguage = (event) => {
    const selectedLanguage = event.target.value;
    i18n.changeLanguage(selectedLanguage);
  };

  // Map language codes to display names
  const languageNames = {
    en: 'English',
    si: 'සිංහල',
    ta: 'தமிழ்'
  };

  return (
    <FormControl 
      size="small" 
      sx={{ 
        minWidth: 100,
        '& .MuiOutlinedInput-root': {
          borderRadius: '20px',
          backgroundColor: 'rgba(0, 0, 0, 0.04)',
          '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.08)',
          },
          '&.Mui-focused': {
            backgroundColor: 'rgba(0, 0, 0, 0.08)',
          },
        },
        '& .MuiSelect-select': {
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '4px 14px',
        }
      }}
    >
      <Select
        value={i18n.language}
        onChange={changeLanguage}
        displayEmpty
        startAdornment={
          <Tooltip 
            title={t("changeLanguage")}
            placement="bottom"
            componentsProps={{
              tooltip: {
                sx: {
                  bgcolor: 'rgba(0, 0, 0, 0.7)',
                  fontSize: '0.875rem',
                  '& .MuiTooltip-arrow': {
                    color: 'rgba(0, 0, 0, 0.7)',
                  },
                },
              },
            }}
          >
            <LanguageIcon fontSize="small" sx={{ mr: 1, cursor: 'pointer' }} />
          </Tooltip>
        }
        sx={{ 
          color: 'inherit',
          '& .MuiOutlinedInput-notchedOutline': {
            border: 'none',
          },
          '& .MuiSelect-icon': {
            color: 'inherit',
          },
          '& .MuiSelect-select': {
            paddingLeft: '8px',
          }
        }}
      >
        {Object.entries(languageNames).map(([code, name]) => (
          <MenuItem key={code} value={code}>
            {name}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

export default LanguageSwitcher;