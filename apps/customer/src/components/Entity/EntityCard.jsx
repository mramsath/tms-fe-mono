import { Box, Typography, Button, Chip, Avatar } from '@mui/material';
import { ThreeDotMenu } from '@tms/shared';
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import BusinessIcon from "@mui/icons-material/Business";
import { useTranslation } from 'react-i18next';
import { getSimpleColors } from '../../utils/simpleTheme';

const EntityCard = ({ entity, setShowBranchesPage, setSelectedId, onDelete, onUpdate, userEmail }) => {
  const { t } = useTranslation("entity");
  const themeColors = getSimpleColors(userEmail);

  const handleViewBranches = () => {
    // // Use global function if available
    // if (window.setActiveTab) {
    //   window.setActiveTab('Customer Branches');
    // }
    
    setShowBranchesPage(true);
    setSelectedId(entity.customerId || entity.id);
  };

  const menuOptions = [
    { label: t("actions.update"), action: () => onUpdate(entity), icon: <EditIcon fontSize="small" /> },
    { label: t("actions.delete"), action: () => onDelete(entity.customerId || entity.id), icon: <DeleteIcon fontSize="small" /> },
  ];

  return (
    <Box
      sx={{
        width: { xs: '100%', sm: '48%', md: '23%', lg: '19%' },
        minHeight: '280px',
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
        '&:hover': {
          boxShadow: `0 8px 24px ${themeColors.shadow}`,
          transform: 'translateY(-2px)',
          borderColor: themeColors.primary
        }
      }}
    >
      {/* Header Section with Entity Info */}
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '12px',
        paddingBottom: '10px',
        borderBottom: `1px solid ${themeColors.borderLight}`
      }}>
        <Avatar
          src={entity.imageSrc}
          alt={entity.customerName}
          sx={{
            width: 40,
            height: 40,
            borderRadius: '8px',
            backgroundColor: themeColors.backgroundTertiary,
            fontSize: '16px',
            fontWeight: '600',
            color: themeColors.primary,
            border: `1px solid ${themeColors.borderLight}`
          }}
        >
          <BusinessIcon sx={{ fontSize: 20 }} />
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography 
            variant="h6" 
            sx={{ 
              fontSize: '16px', 
              fontWeight: '600', 
              color: themeColors.textPrimary,
              lineHeight: 1.2,
              marginBottom: '4px',
              wordBreak: 'break-word'
            }}
          >
            {entity.customerName}
          </Typography>
          <Chip
            label={`${entity.branchLocations?.length || 0} branches`}
            size="small"
            sx={{
              height: '20px',
              fontSize: '10px',
              fontWeight: '600',
              backgroundColor: '#e8f5e8',
              color: '#2e7d32',
              border: '1px solid #c8e6c9',
              '& .MuiChip-label': {
                paddingX: '6px'
              }
            }}
          />
        </Box>
      </Box>

      {/* Primary Contact Section */}
      {entity.primaryContactDTO && (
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
                fontWeight: '600',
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
            {entity.primaryContactDTO.firstName} {entity.primaryContactDTO.lastName}
          </Typography>
          
          {entity.primaryContactDTO.email && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, marginBottom: '6px' }}>
              <EmailIcon sx={{ fontSize: 12, color: themeColors.textMuted }} />
              <Typography 
                variant="caption" 
                sx={{ 
                  fontSize: '11px', 
                  color: '#555',
                  wordBreak: 'break-word',
                  lineHeight: 1.2
                }}
              >
                {entity.primaryContactDTO.email}
              </Typography>
            </Box>
          )}
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
            {entity.primaryContactDTO.phoneNumber && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <PhoneIcon sx={{ fontSize: 12, color: themeColors.textMuted }} />
                <Chip
                  label={entity.primaryContactDTO.phoneNumber}
                  size="small"
                  sx={{
                    height: '20px',
                    fontSize: '10px',
                    backgroundColor: '#e3f2fd',
                    color: '#1976d2',
                    border: '1px solid #bbdefb'
                  }}
                />
              </Box>
            )}
            {entity.primaryContactDTO.altPhoneNumber && (
              <Chip
                label={entity.primaryContactDTO.altPhoneNumber}
                size="small"
                sx={{
                  height: '20px',
                  fontSize: '10px',
                  backgroundColor: '#f3e5f5',
                  color: '#7b1fa2',
                  border: '1px solid #ce93d8'
                }}
              />
            )}
          </Box>
        </Box>
      )}

      {/* Address Section */}
      {entity.addressDTO && (
        <Box sx={{ 
          backgroundColor: '#fff8e1',
          borderRadius: '8px',
          padding: '12px',
          border: '1px solid #ffecb3'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, marginBottom: '8px' }}>
            <LocationOnIcon sx={{ fontSize: 14, color: '#f57c00' }} />
            <Typography 
              variant="caption" 
              sx={{ 
                fontSize: '10px', 
                color: '#f57c00', 
                textTransform: 'uppercase',
                fontWeight: '600',
                letterSpacing: '0.3px'
              }}
            >
              Address
            </Typography>
          </Box>
          
          <Box sx={{ lineHeight: 1.3 }}>
            {entity.addressDTO.street && entity.addressDTO.area && (
              <Typography 
                variant="caption" 
                sx={{ 
                  fontSize: '11px', 
                  color: '#555', 
                  display: 'block',
                  marginBottom: '2px'
                }}
              >
                {entity.addressDTO.street}, {entity.addressDTO.area}
              </Typography>
            )}
            {entity.addressDTO.city && entity.addressDTO.state && (
              <Typography 
                variant="caption" 
                sx={{ 
                  fontSize: '11px', 
                  color: '#555', 
                  display: 'block',
                  marginBottom: '2px'
                }}
              >
                {entity.addressDTO.city}, {entity.addressDTO.state}
              </Typography>
            )}
            {entity.addressDTO.country && (
              <Typography 
                variant="caption" 
                sx={{ 
                  fontSize: '11px', 
                  color: '#555', 
                  display: 'block',
                  fontWeight: '500'
                }}
              >
                {entity.addressDTO.country}
              </Typography>
            )}
          </Box>
        </Box>
      )}

      {/* Action Section */}
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center',
        justifyContent: 'center',
        mt: 'auto'
      }}>
        <Button
          onClick={handleViewBranches}
          variant="contained"
          size="small"
          startIcon={<VisibilityIcon sx={{ fontSize: '14px' }} />}
          sx={{
            flex: 1,
            height: '32px',
            backgroundColor: '#1976d2',
            color: '#fff',
            fontSize: '12px',
            fontWeight: '600',
            textTransform: 'none',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(25, 118, 210, 0.3)',
            '&:hover': {
              backgroundColor: '#1565c0',
              boxShadow: '0 4px 12px rgba(25, 118, 210, 0.4)',
              transform: 'translateY(-1px)'
            }
          }}
        >
          {t("viewBranches")}
        </Button>
      </Box>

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

export default EntityCard;
