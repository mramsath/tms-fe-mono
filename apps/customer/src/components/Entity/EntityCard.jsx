import { Box, Typography, Divider } from '@mui/material';
import { ThreeDotMenu } from '@tms/shared';
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useTranslation } from 'react-i18next';

const EntityCard = ({ entity, setShowBranchesPage, setSelectedId, onDelete, onUpdate }) => {
  const { t } = useTranslation("entity");

  const handleViewBranches = () => {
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
        width: { xs: '100%', sm: '48%', md: '25%', lg: '20%' },
        height: '380px',
        borderRadius: '8px',
        backgroundColor: '#FFFFFF',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      {/* Entity Image and Basic Info */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <img
          src={entity.imageSrc || 'https://placehold.co/80'}
          alt={entity.name}
          style={{ width: 50, height: 50, borderRadius: '8px', objectFit: 'cover' }}
        />
        <Box sx={{ flex: 1 }}>
          <Typography variant="body2" sx={{ fontSize: 14, fontWeight: 600, color: '#232323' }}>
            {entity.customerName}
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: '#2563eb', fontSize: 12, textDecoration: 'none', fontWeight: 500 }}
          >
            {entity.branchLocations?.length || 'N/A'} branches
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ my: 1 }} />

      {/* Primary Contact */}
      {entity.primaryContactDTO && (
        <Box>
          <Typography variant="caption" sx={{ fontSize: 10, color: '#666', textTransform: 'uppercase' }}>
            Primary Contact
          </Typography>
          <Typography variant="body2" sx={{ fontSize: 12, fontWeight: 500, color: '#333' }}>
            {entity.primaryContactDTO.firstName} {entity.primaryContactDTO.lastName}
          </Typography>
          {entity.primaryContactDTO.email && (
            <Typography variant="caption" sx={{ fontSize: 11, color: '#555', display: 'block' }}>
              {entity.primaryContactDTO.email}
            </Typography>
          )}
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {entity.primaryContactDTO.phoneNumber && (
              <Typography variant="caption" sx={{ fontSize: 11, color: '#555' }}>
                {entity.primaryContactDTO.phoneNumber}
              </Typography>
            )}
            {entity.primaryContactDTO.altPhoneNumber && (
              <Typography variant="caption" sx={{ fontSize: 11, color: '#777' }}>
                | {entity.primaryContactDTO.altPhoneNumber}
              </Typography>
            )}
          </Box>
        </Box>
      )}

      {/* AddressDTO */}
      {entity.addressDTO && (
        <Box>
          <Typography variant="caption" sx={{ fontSize: 10, color: '#666', textTransform: 'uppercase' }}>
            AddressDTO
          </Typography>
          <Box>
            {entity.addressDTO.street && entity.addressDTO.area && (
              <Typography variant="caption" sx={{ fontSize: 11, color: '#555', display: 'block' }}>
                {entity.addressDTO.street}, {entity.addressDTO.area},
              </Typography>
            )}
            {entity.addressDTO.city && entity.addressDTO.state && (
              <Typography variant="caption" sx={{ fontSize: 11, color: '#555', display: 'block' }}>
                {entity.addressDTO.city}, {entity.addressDTO.state}
              </Typography>
            )}
            {entity.addressDTO.country && (
              <Typography variant="caption" sx={{ fontSize: 11, color: '#555', display: 'block' }}>
                {entity.addressDTO.country}
              </Typography>
            )}
          </Box>
        </Box>
      )}

      {/* View Branches Button */}
      <Box sx={{ mt: 'auto' }}>
        <Box sx={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            onClick={handleViewBranches}
            style={{
              width: '80%',
              height: '36px',
              background: '#232323',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              fontSize: 13,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            {t("viewBranches")}
          </button>
          <Box sx={{ width: '20%', display: 'flex', justifyContent: 'flex-end' }}>
            <ThreeDotMenu options={menuOptions} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default EntityCard;
