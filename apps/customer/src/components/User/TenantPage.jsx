import React, { useEffect, useState } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
} from '@mui/material';
import { OpenFormButton, SnackbarComponentMUI } from '@tms/shared';
import TenantForm from './TenantForm';
import { getAllTenants } from '../../services/UserService';

const TenantPage = () => {
  const [showTenantForm, setShowTenantForm] = useState(false);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const fetchTenants = async () => {
    setLoading(true);
    try {
      const data = await getAllTenants();
      console.log('getAllTenants response:', data); // Debug: log the response
      setTenants(data?.data || []);
    } catch (error) {
      console.error('getAllTenants error:', error); // Debug: log the error
      setTenants([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  // Debug: log tenants state
  console.log('tenants state:', tenants);

  const handleShowSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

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
          label="Add Tenant"
          onClick={() => setShowTenantForm(true)}
        />
      </Box>
      {showTenantForm && (
        <TenantForm
          onSaveComplete={() => {
            setShowTenantForm(false);
            fetchTenants();
          }}
          onCancel={() => setShowTenantForm(false)}
          showSnackbar={handleShowSnackbar}
        />
      )}
      {!showTenantForm &&
        (loading ? (
          <Typography align="center" color="text.secondary" sx={{ my: 4 }}>
            Loading tenants...
          </Typography>
        ) : (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>
                    <b>Tenant ID</b>
                  </TableCell>
                  <TableCell>
                    <b>Name</b>
                  </TableCell>
                  <TableCell>
                    <b>Description</b>
                  </TableCell>
                  {/* Add more columns as needed */}
                </TableRow>
              </TableHead>
              <TableBody>
                {tenants && tenants.length > 0 ? (
                  tenants.map((tenant) => (
                    <TableRow key={tenant.tenantId}>
                      <TableCell>{tenant.tenantId}</TableCell>
                      <TableCell>{tenant.tenantName}</TableCell>
                      <TableCell>{tenant.tenantDescription}</TableCell>
                      {/* Add more cells as needed */}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3}>
                      <Typography align="center" color="text.secondary">
                        No tenants found.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        ))}
      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </Box>
  );
};

export default TenantPage;
