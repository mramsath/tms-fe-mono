import React from 'react';
import { Box, Typography, Checkbox } from '@mui/material';
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import { getTenantColors } from '@tms/shared';

const BranchCard = ({ 
  branch, 
  onDelete, 
  onUpdate, 
  onView, 
  userEmail,
  isChecked = false,
  onCheckboxToggle 
}) => {
  const themeColors = getTenantColors(userEmail);

  const fullName = branch.primaryContactDTO 
    ? `${branch.primaryContactDTO.firstName || ''} ${branch.primaryContactDTO.lastName || ''}`.trim()
    : '';
  
  const fullAddress = branch.addressDTO
    ? `${branch.addressDTO.street || ''}, ${branch.addressDTO.city || ''} ${branch.addressDTO.postalCode || ''} ${branch.addressDTO.state || ''}, ${branch.addressDTO.country || ''}`.trim()
    : '';

  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '280px',
        maxHeight: '320px',
        padding: 0,
        border: `1px solid ${themeColors.borderColor || '#E5E7EB'}`,
        borderRadius: '8px',
        backgroundColor: themeColors.cardBackground || '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        transition: 'all 0.3s ease-in-out',
        overflow: 'hidden',
        boxSizing: 'border-box',
        '&:hover': {
          boxShadow: `0 8px 24px ${themeColors.shadow || 'rgba(0, 0, 0, 0.1)'}`,
          transform: 'translateY(-2px)',
          borderColor: themeColors.primary || '#10B981'
        }
      }}
    >
      {/* Header with Light Green Background */}
      <Box sx={{ 
        backgroundColor: '#E6F7F0', // Light green background
        padding: '12px 16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: `1px solid ${themeColors.borderLight || '#D1FAE5'}`
      }}>
        <Typography 
          variant="h6" 
          sx={{ 
            fontSize: '14px', 
            fontWeight: '600', 
            color: '#1F2937',
            lineHeight: 1.2,
            wordBreak: 'break-word',
            flex: 1
          }}
        >
          {branch.branchName}
        </Typography>
        
        {/* Checkbox in header */}
        {onCheckboxToggle && (
          <Checkbox
            checked={isChecked}
            onChange={(e) => {
              e.stopPropagation();
              onCheckboxToggle(branch.id || branch.branchId);
            }}
            onClick={(e) => e.stopPropagation()}
            sx={{
              color: '#10B981',
              padding: '4px',
              '&.Mui-checked': {
                color: '#10B981',
              },
            }}
          />
        )}
      </Box>

      {/* Card Body (White Background) */}
      <Box sx={{ 
        flex: 1,
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        backgroundColor: '#FFFFFF'
      }}>
        {/* Contact Person with Email */}
        {(fullName || branch.primaryContactDTO?.email) && (
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
            <PersonIcon sx={{ fontSize: 16, color: '#6B7280', mt: 0.5, flexShrink: 0 }} />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, flex: 1 }}>
              {fullName && (
                <Typography 
                  variant="body2" 
                  sx={{ 
                    fontSize: '13px', 
                    color: '#374151',
                    fontWeight: '500',
                    lineHeight: 1.3
                  }}
                >
                  {fullName}
                </Typography>
              )}
              {branch.primaryContactDTO?.email && (
                <Typography 
                  variant="body2" 
                  sx={{ 
                    fontSize: '12px', 
                    color: '#6B7280',
                    wordBreak: 'break-word',
                    lineHeight: 1.3
                  }}
                >
                  {branch.primaryContactDTO.email}
                </Typography>
              )}
            </Box>
          </Box>
        )}

        {/* Phone Numbers */}
        {(branch.primaryContactDTO?.phoneNumber || branch.primaryContactDTO?.altPhoneNumber) && (
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
            <PhoneIcon sx={{ fontSize: 16, color: '#6B7280', mt: 0.5, flexShrink: 0 }} />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {branch.primaryContactDTO.phoneNumber && (
                <Typography 
                  variant="body2" 
                  sx={{ 
                    fontSize: '12px', 
                    color: '#374151',
                    fontWeight: '500',
                    lineHeight: 1.3
                  }}
                >
                  {branch.primaryContactDTO.phoneNumber}
                </Typography>
              )}
              {branch.primaryContactDTO.altPhoneNumber && (
                <Typography 
                  variant="body2" 
                  sx={{ 
                    fontSize: '12px', 
                    color: '#374151',
                    fontWeight: '500',
                    lineHeight: 1.3
                  }}
                >
                  {branch.primaryContactDTO.altPhoneNumber}
                </Typography>
              )}
            </Box>
          </Box>
        )}

        {/* Address */}
        {fullAddress && (
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'flex-start', 
            gap: 1,
            marginTop: 'auto'
          }}>
            <LocationOnIcon sx={{ fontSize: 16, color: '#6B7280', mt: 0.5, flexShrink: 0 }} />
            <Typography 
              variant="body2" 
              sx={{ 
                fontSize: '12px', 
                color: '#6B7280',
                wordBreak: 'break-word',
                lineHeight: 1.4,
                flex: 1
              }}
            >
              {fullAddress}
            </Typography>
          </Box>
        )}

        {/* Action Icons (Bottom Right) */}
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'flex-end', 
          gap: 1,
          marginTop: 'auto',
          paddingTop: '8px',
          borderTop: `1px solid ${themeColors.borderLight || '#F3F4F6'}`
        }}>
          <Box
            onClick={(e) => {
              e.stopPropagation();
              onView && onView(branch);
            }}
            sx={{
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#6B7280',
              '&:hover': {
                backgroundColor: '#F3F4F6',
                color: '#374151'
              },
              transition: 'all 0.2s'
            }}
          >
            <VisibilityIcon sx={{ fontSize: 18 }} />
          </Box>
          <Box
            onClick={(e) => {
              e.stopPropagation();
              onUpdate(branch);
            }}
            sx={{
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#6B7280',
              '&:hover': {
                backgroundColor: '#F3F4F6',
                color: '#374151'
              },
              transition: 'all 0.2s'
            }}
          >
            <EditIcon sx={{ fontSize: 18 }} />
          </Box>
          <Box
            onClick={(e) => {
              e.stopPropagation();
              onDelete(branch.id || branch.branchId);
            }}
            sx={{
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#6B7280',
              '&:hover': {
                backgroundColor: '#FEE2E2',
                color: '#DC2626'
              },
              transition: 'all 0.2s'
            }}
          >
            <DeleteIcon sx={{ fontSize: 18 }} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default BranchCard;
