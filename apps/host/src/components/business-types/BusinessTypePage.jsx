import React, { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { 
  getAllBusinessTypes,
  OpenFormButton, 
  SnackbarComponentMUI, 
  PageLoader 
} from '@tms/shared';

const BusinessTypePage = ({ userInfo }) => {
  const [businessTypes, setBusinessTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const fetchBusinessTypes = async () => {
    setLoading(true);
    try {
      const response = await getAllBusinessTypes();
      const data = response?.data || response || [];
      setBusinessTypes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching business types:', error);
      setBusinessTypes([]);
      setSnackbar({
        open: true,
        message: 'Failed to load business types',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusinessTypes();
  }, []);

  if (loading) {
    return <PageLoader message="Loading business types..." />;
  }

  return (
    <Box p={2} sx={{ position: 'relative', minHeight: '80vh' }}>
      <Box
        display="flex"
        justifyContent="flex-end"
        alignItems="center"
        gap={2}
        mb={2}
      >
        <OpenFormButton
          label="Add Business Type"
          onClick={() => {
            setSnackbar({
              open: true,
              message: 'Add business type functionality coming soon',
              severity: 'info',
            });
          }}
        />
      </Box>

      {businessTypes.length === 0 ? (
        <Box display="flex" justifyContent="center" alignItems="center" height="400px">
          <div>No business types found.</div>
        </Box>
      ) : (
        <Box>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e0e0e0', backgroundColor: '#f5f5f5' }}>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold' }}>ID</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold' }}>Name</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {businessTypes.map((type, index) => (
                <tr 
                  key={type.id || index} 
                  style={{ 
                    borderBottom: '1px solid #e0e0e0',
                  }}
                >
                  <td style={{ padding: '12px' }}>{type.id || '-'}</td>
                  <td style={{ padding: '12px' }}>{type.name || type.businessTypeName || '-'}</td>
                  <td style={{ padding: '12px' }}>
                    <Box display="flex" gap={1}>
                      <button 
                        onClick={() => {
                          setSnackbar({
                            open: true,
                            message: 'Edit business type functionality coming soon',
                            severity: 'info',
                          });
                        }}
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => {
                          setSnackbar({
                            open: true,
                            message: 'Delete business type functionality coming soon',
                            severity: 'info',
                          });
                        }}
                      >
                        Delete
                      </button>
                    </Box>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
      )}

      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </Box>
  );
};

export default BusinessTypePage;

