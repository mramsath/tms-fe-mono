import React from 'react';
import { Box, Typography, Chip, Checkbox } from '@mui/material';
import { ThreeDotMenu } from '@tms/shared';
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import { useTranslation } from 'react-i18next';
import { getTenantColors } from '@tms/shared';

const BranchCard = ({
  branch,
  onDelete,
  onUpdate,
  onView,
  userEmail,
  isChecked,
  onCheckboxToggle,
}) => {
    const { t } = useTranslation("entity");
    const themeColors = getTenantColors(userEmail);

    const menuOptions = [
        { label: t("actions.view"), action: () => onView && onView(branch), icon: <VisibilityIcon fontSize="small" /> },
        { label: t("actions.update"), action: () => onUpdate(branch), icon: <EditIcon fontSize="small" /> },
        { label: t("actions.delete"), action: () => onDelete(branch.branchId || branch.id), icon: <DeleteIcon fontSize="small" /> },
    ];

    return (
        <Box
            sx={{
                width: '100%',
                minHeight: '290px',
                maxHeight: '320px',
                maxWidth: '100%',
                padding: '16px',
                border: `1px solid ${themeColors.borderColor}`,
                borderRadius: '12px',
                backgroundColor: themeColors.cardBackground,
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                position: 'relative',
                transition: 'all 0.3s ease-in-out',
                cursor: 'pointer',
                boxSizing: 'border-box',
                overflow: 'hidden',
                '&:hover': {
                    boxShadow: `0 8px 24px ${themeColors.shadow}`,
                    transform: 'translateY(-2px)',
                    borderColor: themeColors.primary
                }
            }}
        >
            {/* Header with Branch Name */}
            <Box sx={{ 
                borderBottom: `1px solid ${themeColors.borderLight}`,
                paddingBottom: '8px',
                marginBottom: '4px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start'
            }}>
                <Typography 
                    variant="h6" 
                    sx={{ 
                        fontSize: '16px', 
                        fontWeight: '600', 
                        color: themeColors.textPrimary,
                        lineHeight: 1.2,
                        wordBreak: 'break-word',
                        flex: 1,
                        paddingRight: onCheckboxToggle ? '80px' : '50px'
                    }}
                >
                    {branch.branchName}
                </Typography>
            </Box>

            {/* Primary Contact Section */}
            {branch.primaryContactDTO && (
                <Box sx={{ 
                    backgroundColor: '#f8f9fa',
                    borderRadius: '8px',
                    padding: '12px',
                    border: '1px solid #e9ecef'
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, marginBottom: '8px' }}>
                        <PersonIcon sx={{ fontSize: 14, color: '#1976d2' }} />
                        <Typography 
                            variant="caption" 
                            sx={{ 
                                fontSize: '10px', 
                                color: '#1976d2', 
                                textTransform: 'uppercase',
                                fontWeight: '500',
                                letterSpacing: '0.3px'
                            }}
                        >
                            Contact
                        </Typography>
                    </Box>
                    
                    <Typography 
                        variant="body2" 
                        sx={{ 
                            fontSize: '13px', 
                            fontWeight: '600', 
                            color: '#2c3e50',
                            marginBottom: '6px',
                            lineHeight: 1.2
                        }}
                    >
                        {branch.primaryContactDTO.firstName} {branch.primaryContactDTO.lastName}
                    </Typography>
                    
                    {branch.primaryContactDTO.email && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, marginBottom: '6px' }}>
                            <EmailIcon sx={{ fontSize: 12, color: themeColors.textMuted }} />
                            <Typography 
                                variant="caption" 
                                sx={{ 
                                    fontSize: '11px', 
                                    color: '#555',
                                    wordBreak: 'break-word',
                                    lineHeight: 1.2,
                                    fontWeight: '600'
                                }}
                            >
                                {branch.primaryContactDTO.email}
                            </Typography>
                        </Box>
                    )}
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
                        {branch.primaryContactDTO.phoneNumber && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <PhoneIcon sx={{ fontSize: 12, color: themeColors.textMuted }} />
                                <Chip
                                    label={branch.primaryContactDTO.phoneNumber}
                                    size="small"
                                    sx={{
                                        height: '20px',
                                        fontSize: '10px',
                                        backgroundColor: '#e3f2fd',
                                        color: '#1976d2',
                                        border: '1px solid #bbdefb',
                                        fontWeight: '600'
                                    }}
                                />
                            </Box>
                        )}
                        {branch.primaryContactDTO.altPhoneNumber && (
                            <Chip
                                label={branch.primaryContactDTO.altPhoneNumber}
                                size="small"
                                sx={{
                                    height: '20px',
                                    fontSize: '10px',
                                    backgroundColor: '#f3e5f5',
                                    color: '#7b1fa2',
                                    border: '1px solid #ce93d8',
                                    fontWeight: '600'
                                }}
                            />
                        )}
                    </Box>
                </Box>
            )}

            {/* Address Section */}
            {branch.addressDTO && (
                <Box sx={{ 
                    backgroundColor: '#fff8e1',
                    borderRadius: '8px',
                    padding: '12px',
                    border: '1px solid #ffecb3',
                    marginTop: 'auto',
                    flex: '0 0 auto',
                    overflow: 'hidden'
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, marginBottom: '8px' }}>
                        <LocationOnIcon sx={{ fontSize: 14, color: '#f57c00' }} />
                        <Typography 
                            variant="caption" 
                            sx={{ 
                                fontSize: '10px', 
                                color: '#f57c00', 
                                textTransform: 'uppercase',
                                fontWeight: '500',
                                letterSpacing: '0.3px'
                            }}
                        >
                            Address
                        </Typography>
                    </Box>
                    
                    <Box sx={{ 
                        lineHeight: 1.3,
                        wordBreak: 'break-word',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                    }}>
                        {branch.addressDTO.street && branch.addressDTO.area && (
                            <Typography 
                                variant="caption" 
                                sx={{ 
                                    fontSize: '11px', 
                                    color: '#555', 
                                    display: 'block',
                                    marginBottom: '2px',
                                    wordBreak: 'break-word',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    fontWeight: '600'
                                }}
                                title={`${branch.addressDTO.street}, ${branch.addressDTO.area}`}
                            >
                                {branch.addressDTO.street}, {branch.addressDTO.area}
                            </Typography>
                        )}
                        {branch.addressDTO.city && branch.addressDTO.state && (
                            <Typography 
                                variant="caption" 
                                sx={{ 
                                    fontSize: '11px', 
                                    color: '#555', 
                                    display: 'block',
                                    marginBottom: '2px',
                                    wordBreak: 'break-word',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    fontWeight: '600'
                                }}
                                title={`${branch.addressDTO.city}, ${branch.addressDTO.state}`}
                            >
                                {branch.addressDTO.city}, {branch.addressDTO.state}
                            </Typography>
                        )}
                        {branch.addressDTO.country && (
                            <Typography 
                                variant="caption" 
                                sx={{ 
                                    fontSize: '11px', 
                                    color: '#555', 
                                    display: 'block',
                                    fontWeight: '600',
                                    wordBreak: 'break-word',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap'
                                }}
                                title={branch.addressDTO.country}
                            >
                                {branch.addressDTO.country}
                            </Typography>
                        )}
                    </Box>
                </Box>
            )}

            {/* Checkbox - Top Right (when in selection mode) */}
            {onCheckboxToggle && (
              <Box sx={{ 
                position: 'absolute',
                top: '12px',
                right: '48px',
                zIndex: 3
              }}>
                <Checkbox
                  checked={isChecked || false}
                  onChange={() =>
                    onCheckboxToggle(branch.branchId || branch.id)
                  }
                  onClick={(e) => e.stopPropagation()}
                  sx={{
                    color: 'rgba(0, 119, 25, 1)',
                    '&.Mui-checked': {
                      color: 'rgba(0, 119, 25, 1)',
                    },
                    padding: 0,
                    margin: 0,
                  }}
                />
              </Box>
            )}

            {/* Three Dots Menu */}
            <Box sx={{ 
                position: 'absolute',
                top: '12px',
                right: '12px',
                zIndex: 2,
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                borderRadius: '6px',
                padding: '2px',
                backdropFilter: 'blur(4px)'
            }}>
                <ThreeDotMenu options={menuOptions} />
            </Box>
        </Box>
    );
};

export default BranchCard;