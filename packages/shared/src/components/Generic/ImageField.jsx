import React, { useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Avatar,
  IconButton,
  CircularProgress,
} from '@mui/material';
import { PhotoCamera, Delete, CloudUpload } from '@mui/icons-material';

const ImageField = ({
  label = "Image",
  name,
  value,
  onChange,
  onBlur,
  error,
  helperText= "",
  required = false,
  disabled = false,
  accept = "image/*",
  maxSize = 5 * 1024 * 1024, // 5MB default
  allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  variant = "avatar", // "avatar" | "rectangular" | "square"
  width = 120,
  height = 120,
  placeholder = "Upload Image",
  showFileName = false,
  multiple = false,
  onError,
  sx = {},
  ...props
}) => {
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(value || null);

  const validateFile = (file) => {
    // Check file type
    if (!allowedTypes.includes(file.type)) {
      const error = `Please upload a valid image file (${allowedTypes.join(', ')})`;
      if (onError) onError(error);
      return false;
    }

    // Check file size
    if (file.size > maxSize) {
      const error = `Image size should be less than ${(maxSize / (1024 * 1024)).toFixed(1)}MB`;
      if (onError) onError(error);
      return false;
    }

    return true;
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!validateFile(file)) {
      event.target.value = '';
      return;
    }

    setLoading(true);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target.result);
      setLoading(false);
      
      // Call onChange with the file
      if (onChange) {
        onChange(file);
      }
    };
    reader.onerror = () => {
      setLoading(false);
      if (onError) onError('Error reading file');
    };
    reader.readAsDataURL(file);

    // Clear the input value to allow re-uploading the same file
    event.target.value = '';
  };

  const handleRemove = () => {
    setPreview(null);
    if (onChange) {
      onChange(null);
    }
  };

  const handleClick = () => {
    if (!disabled) {
      document.getElementById(`image-input-${name}`).click();
    }
  };

  const renderImageContainer = () => {
    const commonProps = {
      sx: {
        width,
        height,
        border: error ? '2px solid #f44336' : '2px dashed #e0e0e0',
        borderRadius: variant === 'avatar' ? '50%' : 1,
        cursor: disabled ? 'default' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fafafa',
        position: 'relative',
        overflow: 'hidden',
        '&:hover': disabled ? {} : {
          borderColor: '#1976d2',
          backgroundColor: '#f5f5f5',
        },
        ...sx,
      },
      onClick: handleClick,
    };

    if (variant === 'avatar') {
      return (
        <Avatar
          src={preview}
          {...commonProps}
        >
          {!preview && !loading && (
            <PhotoCamera sx={{ fontSize: 40, color: 'grey.400' }} />
          )}
          {loading && <CircularProgress size={24} />}
        </Avatar>
      );
    }

    return (
      <Box {...commonProps}>
        {preview ? (
          <img
            src={preview}
            alt="Preview"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        ) : loading ? (
          <CircularProgress size={24} />
        ) : (
          <Box display="flex" flexDirection="column" alignItems="center" gap={1}>
            <CloudUpload sx={{ fontSize: 40, color: 'grey.400' }} />
            <Typography variant="caption" color="textSecondary" textAlign="center">
              {placeholder}
            </Typography>
          </Box>
        )}
      </Box>
    );
  };

  return (
    <Box display="flex" flexDirection="column" alignItems="center" gap={2}>
      {label && (
        <Typography variant="subtitle2" color="textSecondary">
          {label} {required && <span style={{ color: '#f44336' }}>*</span>}
        </Typography>
      )}

      {renderImageContainer()}

      <input
        id={`image-input-${name}`}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        onBlur={onBlur}
        multiple={multiple}
        disabled={disabled}
        style={{ display: 'none' }}
        {...props}
      />

      <Box display="flex" gap={1} flexWrap="wrap" justifyContent="center">
        <Button
          variant="outlined"
          size="small"
          startIcon={<PhotoCamera />}
          onClick={handleClick}
          disabled={disabled || loading}
        >
          {preview ? 'Change' : 'Upload'}
        </Button>

        {preview && (
          <IconButton
            size="small"
            color="error"
            onClick={handleRemove}
            disabled={disabled}
            title="Remove image"
          >
            <Delete />
          </IconButton>
        )}
      </Box>

      {showFileName && preview && typeof value === 'object' && value?.name && (
        <Typography variant="caption" color="textSecondary" textAlign="center">
          {value.name}
        </Typography>
      )}

      {(error || helperText) && (
        <Typography
          variant="caption"
          color={error ? "error" : "textSecondary"}
          textAlign="center"
        >
          {error || helperText}
        </Typography>
      )}
    </Box>
  );
};

export default ImageField;