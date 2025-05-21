import React from 'react';
import { Box, Button, TextField, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const GenericHeader = ({
    title,
    isEditing = false,
    setIsEditing,
    formik,
    fieldName,
    placeholder,
    onBackClick,
    additionalInfo,
    dateTime,
}) => {
    return (
        <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            padding={0}
            gap={{ xs: 1, sm: 1, md:2 }}
        >
            <Box display="flex" alignItems="center" p={0.5}>
                <Button
                    onClick={onBackClick}
                    style={{
                        marginRight: '12px',
                        backgroundColor: '#F7F7F7',
                        height: { xs: '30px', sm: '40px', md: '40px' },
                        width: { xs: '30px', sm: '40px', md: '40px' },
                    }}
                    color="primary"
                >
                    <ArrowBackIcon />
                </Button>
                <Box display="flex" flexDirection="column" gap={0} style={{ width: '100%' }}>
                    {isEditing && formik ? (
                        <TextField
                            fullWidth
                            name={fieldName}
                            value={formik.values[fieldName]}
                            onChange={formik.handleChange}
                            onBlur={() => {
                                formik.handleBlur(fieldName);
                                setIsEditing(false);
                            }}
                            autoFocus
                            placeholder={placeholder}
                            variant="standard"
                            inputProps={{
                                style: { fontSize: {xs:9, md:12}, fontWeight: 'bold' },
                            }}
                            style={{ maxWidth: '300px', marginBottom: '2px' }}
                            error={formik.touched[fieldName] && Boolean(formik.errors[fieldName])}
                            helperText={formik.touched[fieldName] && formik.errors[fieldName]}
                        />
                    ) : (
                        <Typography
                            variant="h6"
                            sx={{
                                fontSize: {xs:9, md:12},
                                fontWeight: 'bold',
                                color: '#808080',
                                cursor: 'pointer', // Always show pointer cursor to indicate it's clickable
                            }}
                            onClick={() => setIsEditing && setIsEditing(true)} // Remove the isEditing condition
                        >
                            {formik?.values[fieldName] || title}
                        </Typography>
                    )}
                </Box>
            </Box>
            <Box display="flex" gap={1.5}>
                {additionalInfo?.map((info, index) => (
                    <Box
                        key={index}
                        sx={{
                            backgroundColor: info.backgroundColor || '#053E7F',
                            color: info.color || '#FFFFFF',
                            padding: '6px 12px',
                            borderRadius: '6px',
                            textAlign: 'center',
                        }}
                    >
                        <Typography sx={{ fontSize: '12px' }}>{info.text}</Typography>
                    </Box>
                ))}
                {dateTime && (
                    <Box
                        sx={{
                            backgroundColor: '#E6F0FF',
                            color: '#0056B3',
                            padding: { xs: '4px 8px', md: '6px 12px' },
                            borderRadius: '6px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: { xs: 0.5, sm: 1, md: 2 },
                        }}
                    >
                        <Typography sx={{ fontSize: {xs:8, md:12}, fontWeight: 'bold' }}>
                            {dateTime.date}
                        </Typography>
                        <Typography sx={{ fontSize: {xs:8, md:12}, fontWeight: 'bold' }}>|</Typography>
                        <Typography sx={{ fontSize: {xs:8, md:12}, fontWeight: 'bold' }}>
                            {dateTime.time}
                        </Typography>
                    </Box>
                )}
            </Box>
        </Box>
    );
};

export default GenericHeader;