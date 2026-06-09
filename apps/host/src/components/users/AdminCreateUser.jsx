import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Checkbox,
  FormControlLabel,
  TextField,
  Divider,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  InputField,
  SnackbarComponentMUI,
  GenericHeader,
  ActionButtons,
  CustomTabs,
  createUser,
  editUser,
  LoadingOverlay,
  getTenantColors,
  getRoles,
  getAvailablePermissions,
  getAllBranches,
} from '@tms/shared';

// roleOptions moved to component state as availableRoles


// Fallback permissions list used only when the backend permission API is unavailable
const allPermissions = [
  'product:read',
  'product:create',
  'product:update',
  'product:delete',
  'category:read',
  'category:create',
  'category:update',
  'category:delete',
  'customer:read',
  'customer:create',
  'customer:update',
  'customer:delete',
  'vehicle:read',
  'vehicle:create',
  'vehicle:update',
  'vehicle:delete',
  'driver:read',
  'driver:create',
  'driver:update',
  'driver:delete',
  'transport_order:read',
  'transport_order:create',
  'transport_order:update',
  'transport_order:delete',
  'route:read',
  'route:create',
  'route:update',
  'route:delete',
  'dashboard:read',
];

const AdminCreateUser = ({ userInfo, initialTenantId, initialUser, onBack, onUserCreated }) => {
  const isEditMode = !!initialUser;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const tenantColors = getTenantColors(userInfo?.email);

  const [tabIndex, setTabIndex] = useState(0);
  const [form, setForm] = useState({
    userName: initialUser?.username || initialUser?.userName || '',
    email: initialUser?.email || '',
    firstName: initialUser?.firstName || initialUser?.given_name || '',
    lastName: initialUser?.lastName || initialUser?.family_name || '',
    password: '',
    confirmPassword: '',
    roles: initialUser?.realmRoles || initialUser?.roles || [],
    permissions: initialUser?.permissions || [],
    tenantId: initialTenantId || initialUser?.tenantId || userInfo?.tenantId || '',
    userId: initialUser?.id || initialUser?.userId || null,
    managedBranchIds: initialUser?.managedBranchIds || (initialUser?.branchId ? [initialUser.branchId] : []),
  });
  const [submitting, setSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [errors, setErrors] = useState({});
  const [permissionsDialogOpen, setPermissionsDialogOpen] = useState(false);
  const [tempPermissions, setTempPermissions] = useState([]);
  const [permissionSearch, setPermissionSearch] = useState('');
  const [rolesDialogOpen, setRolesDialogOpen] = useState(false);
  const [tempRoles, setTempRoles] = useState([]);
  const [availableRoles, setAvailableRoles] = useState([]);
  const [branchesDialogOpen, setBranchesDialogOpen] = useState(false);
  const [tempBranches, setTempBranches] = useState([]);
  const [availableBranches, setAvailableBranches] = useState([]);
  const [availablePermissions, setAvailablePermissions] = useState([]);
  const [branchSearch, setBranchSearch] = useState('');

  const formatRoleLabel = (roleValue) => {
    if (!roleValue || typeof roleValue !== 'string') {
      return '';
    }

    const friendlyOverrides = {
      'branch-manager': 'Branch Manager',
      'mobile-user': 'Mobile User',
      'superadmin': 'Super Admin',
    };

    if (friendlyOverrides[roleValue]) {
      return friendlyOverrides[roleValue];
    }

    return roleValue
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, (match) => match.toUpperCase());
  };

  // Fetch roles, branches and permissions
  useEffect(() => {
    const fetchRefData = async () => {
      try {
        const [rolesData, branchesData, permissionsData] = await Promise.allSettled([
          getRoles(),
          getAllBranches({ tenantId: userInfo?.tenantId || initialTenantId }),
          getAvailablePermissions(),
        ]);

        if (rolesData.status === 'fulfilled' && Array.isArray(rolesData.value)) {
          const formatted = rolesData.value.map(r => {
            const val = typeof r === 'string' ? r : r.name;
            return {
              label: formatRoleLabel(val),
              value: val
            };
          }).sort((a, b) => a.label.localeCompare(b.label));
          setAvailableRoles(formatted);
        } else {
          // Fallback
          setAvailableRoles([
            { label: 'Admin', value: 'admin' },
            { label: 'Standard', value: 'standard' },
          ]);
        }

        if (branchesData.status === 'fulfilled' && Array.isArray(branchesData.value)) {
          setAvailableBranches(branchesData.value);
        }

        if (permissionsData.status === 'fulfilled' && Array.isArray(permissionsData.value)) {
          setAvailablePermissions(permissionsData.value);
        } else {
          console.warn('Failed to fetch permissions from API, using fallback permissions');
          setAvailablePermissions(allPermissions);
        }
      } catch (err) {
        console.error('Failed to fetch reference data', err);
        setAvailablePermissions(allPermissions);
      }
    };
    fetchRefData();
  }, [initialTenantId, userInfo?.tenantId]);

  const tabs = [
    { label: 'Details' },
    { label: 'Password' },
    { label: 'Roles & Permissions' },
  ];

  const handleTabChange = (event, newValue) => {
    setTabIndex(newValue);
  };

  const handleInputChange = (field) => (eventOrValue) => {
    const value = eventOrValue?.target?.value ?? eventOrValue;
    setForm((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  // Validation functions
  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  };

  // Roles dialog handlers
  const handleOpenRolesDialog = () => {
    setTempRoles([...form.roles]);
    setRolesDialogOpen(true);
  };

  const getEffectivePermissions = () => {
    return availablePermissions.length > 0 ? availablePermissions : allPermissions;
  };

  const groupPermissionsByResource = (permissions) => {
    return permissions.reduce((acc, permission) => {
      if (!permission) {
        return acc;
      }
      const [resourceKey] = permission.split(':');
      const resourceLabel = resourceKey
        .split('_')
        .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
        .join(' ');

      if (!acc[resourceLabel]) {
        acc[resourceLabel] = [];
      }
      acc[resourceLabel].push(permission);
      return acc;
    }, {});
  };

  const handleCloseRolesDialog = () => {
    setRolesDialogOpen(false);
  };

  const handleSaveRoles = () => {
    setForm((prev) => ({ ...prev, roles: tempRoles }));
    handleCloseRolesDialog();
  };

  const handleToggleRole = (role) => {
    setTempRoles((prev) => {
      if (prev.includes(role)) {
        return prev.filter((r) => r !== role);
      } else {
        return [...prev, role];
      }
    });
  };

  const handleSelectAllRoles = () => {
    const allSelected = availableRoles.every((option) => tempRoles.includes(option.value));
    if (allSelected) {
      setTempRoles([]);
    } else {
      setTempRoles(availableRoles.map((option) => option.value));
    }
  };

  // Permissions dialog handlers
  const handleOpenPermissionsDialog = () => {
    setTempPermissions([...form.permissions]);
    setPermissionsDialogOpen(true);
  };

  const handleClosePermissionsDialog = () => {
    setPermissionsDialogOpen(false);
    setPermissionSearch('');
  };

  const handleSavePermissions = () => {
    setForm((prev) => ({ ...prev, permissions: tempPermissions }));
    handleClosePermissionsDialog();
  };

  const handleTogglePermission = (permission) => {
    setTempPermissions((prev) => {
      if (prev.includes(permission)) {
        return prev.filter((p) => p !== permission);
      } else {
        return [...prev, permission];
      }
    });
  };

  const handleSelectAllPermissions = () => {
    const filtered = getFilteredPermissions();
    const allSelected = filtered.every((p) => tempPermissions.includes(p));
    if (allSelected) {
      // Deselect all filtered permissions
      setTempPermissions((prev) => prev.filter((p) => !filtered.includes(p)));
    } else {
      // Select all filtered permissions
      setTempPermissions((prev) => {
        const newPerms = [...prev];
        filtered.forEach((p) => {
          if (!newPerms.includes(p)) {
            newPerms.push(p);
          }
        });
        return newPerms;
      });
    }
  };

  const getFilteredPermissions = () => {
    const permissions = getEffectivePermissions();
    if (!permissionSearch.trim()) {
      return permissions;
    }
    const searchLower = permissionSearch.toLowerCase();
    return permissions.filter((p) => p.toLowerCase().includes(searchLower));
  };

  const getFilteredPermissionsByResource = () => {
    const filtered = getFilteredPermissions();
    const filteredByResource = {};
    const groupedPermissions = groupPermissionsByResource(filtered);

    Object.entries(groupedPermissions).forEach(([resource, perms]) => {
      if (perms.length > 0) {
        filteredByResource[resource] = perms;
      }
    });

    return filteredByResource;
  };

  // Branch dialog handlers
  const handleOpenBranchesDialog = () => {
    setTempBranches([...form.managedBranchIds]);
    setBranchSearch('');
    setBranchesDialogOpen(true);
  };

  const handleCloseBranchesDialog = () => {
    setBranchesDialogOpen(false);
    setBranchSearch('');
  };

  const getSortedAndFilteredBranches = () => {
    let filtered = availableBranches;
    
    // Filter by search term
    if (branchSearch.trim()) {
      const searchLower = branchSearch.toLowerCase();
      filtered = filtered.filter((branch) => {
        const branchName = (branch.branchName || branch.name || `Branch ${branch.branchId || branch.id}`).toLowerCase();
        return branchName.includes(searchLower);
      });
    }
    
    // Sort alphabetically by branch name
    return filtered.sort((a, b) => {
      const nameA = (a.branchName || a.name || `Branch ${a.branchId || a.id}`).toLowerCase();
      const nameB = (b.branchName || b.name || `Branch ${b.branchId || b.id}`).toLowerCase();
      return nameA.localeCompare(nameB);
    });
  };

  const handleSaveBranches = () => {
    setForm((prev) => ({ ...prev, managedBranchIds: tempBranches }));
    handleCloseBranchesDialog();
  };

  const handleToggleBranch = (branchId) => {
    setTempBranches((prev) => {
      if (prev.includes(branchId)) {
        return prev.filter((id) => id !== branchId);
      } else {
        return [...prev, branchId];
      }
    });
  };

  const handleSelectAllBranches = () => {
    const allSelected = availableBranches.every((b) => tempBranches.includes(b.branchId || b.id));
    if (allSelected) {
      setTempBranches([]);
    } else {
      setTempBranches(availableBranches.map((b) => b.branchId || b.id));
    }
  };

  const handleSubmit = async () => {
    const newErrors = {};

    // Validate userName (3-50 characters)
    if (!form.userName || form.userName.trim().length < 3) {
      newErrors.userName = 'Username must be at least 3 characters';
    } else if (form.userName.length > 50) {
      newErrors.userName = 'Username must not exceed 50 characters';
    }

    // Validate email
    if (!form.email) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(form.email)) {
      newErrors.email = 'Invalid email format';
    }

    // Validate firstName (max 100 characters)
    if (!form.firstName) {
      newErrors.firstName = 'First name is required';
    } else if (form.firstName.length > 100) {
      newErrors.firstName = 'First name must not exceed 100 characters';
    }

    // Validate lastName (max 100 characters)
    if (!form.lastName) {
      newErrors.lastName = 'Last name is required';
    } else if (form.lastName.length > 100) {
      newErrors.lastName = 'Last name must not exceed 100 characters';
    }

    // Password validation (min 8 characters for new users)
    if (!isEditMode) {
      if (!form.password) {
        newErrors.password = 'Password is required';
      } else if (form.password.length < 8) {
        newErrors.password = 'Password must be at least 8 characters';
      }
    } else if (form.password && form.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (form.password && form.password !== form.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Tenant ID validation
    if (!form.tenantId) {
      newErrors.tenantId = 'Tenant ID is required';
    }

    // Roles are optional, but if provided, validate
    // Permissions are optional

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setSnackbar({
        open: true,
        message: 'Please fix the validation errors',
        severity: 'error'
      });
      return;
    }

    setErrors({});

    setSubmitting(true);
    try {
      // Prepare user data according to API spec
      const userData = {
        userName: form.userName.trim(),
        email: form.email.trim(),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        tenantId: Number(form.tenantId),
        ...(form.roles.length > 0 && { roles: form.roles }),
        ...(form.permissions.length > 0 && { permissions: form.permissions }),
        ...(form.roles.includes('branch-manager') && form.managedBranchIds.length > 0 && { managedBranchIds: form.managedBranchIds }),
      };

      // Map branch info from managedBranchIds for Keycloak attributes
      if (form.managedBranchIds.length > 0) {
        const firstBranchId = form.managedBranchIds[0];
        userData.branchId = firstBranchId.toString();

        const selectedBranch = availableBranches.find(b => (b.branchId || b.id)?.toString() === firstBranchId?.toString());
        if (selectedBranch) {
          userData.branchName = selectedBranch.branchName || selectedBranch.name || `Branch ${firstBranchId}`;
        } else if (initialUser && (initialUser.branchId?.toString() === firstBranchId?.toString())) {
          // Use branch name from initial user if not found in available branches yet
          userData.branchName = initialUser.branchName;
        }
      }

      if (isEditMode) {
        // Use editUser API for updates
        await editUser({
          userId: form.userId,
          ...userData,
          ...(form.password && { password: form.password }),
        });
        setSnackbar({ open: true, message: 'User updated successfully', severity: 'success' });
      } else {
        // Password is required for new users
        await createUser({
          ...userData,
          password: form.password,
        });
        setSnackbar({ open: true, message: 'User created successfully', severity: 'success' });
      }

      // Delay callback to allow snackbar to display before component unmounts
      if (onUserCreated) {
        setTimeout(() => {
          onUserCreated(isEditMode);
        }, 1500);
      }

      if (!isEditMode) {
        setForm((prev) => ({
          ...prev,
          userName: '',
          email: '',
          firstName: '',
          lastName: '',
          password: '',
          confirmPassword: '',
          roles: [],
          permissions: [],
          managedBranchIds: [],
        }));
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      if (error.response?.status === 409) {
        console.error('Conflict Details:', error.response.data);
      }
      const message =
        error?.response?.data?.message || (error.response?.status === 409 ? 'User already exists' : error?.message) || `Failed to ${isEditMode ? 'update' : 'create'} user`;
      setSnackbar({ open: true, message, severity: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const isAdminRole = form.roles.includes('admin');
  const isBranchManager = form.roles.includes('branch-manager');

  const handleClear = () => {
    if (!isEditMode) {
      setForm({
        userName: '',
        email: '',
        firstName: '',
        lastName: '',
        password: '',
        confirmPassword: '',
        roles: [],
        permissions: [],
        managedBranchIds: [],
        tenantId: initialTenantId || userInfo?.tenantId || '',
        userId: null,
      });
      setErrors({});
      setTabIndex(0);
    }
  };

  const handleCancel = () => {
    if (onBack) {
      onBack();
    } else {
      window.history.back();
    }
  };

  const handleNext = () => {
    if (tabIndex < tabs.length - 1) {
      setTabIndex(tabIndex + 1);
    }
  };

  return (
    <LoadingOverlay
      open={submitting}
      message={isEditMode ? 'Updating user...' : 'Creating user...'}
      color={tenantColors?.primary || '#053E7F'}
    >
      <Box
        bgcolor={tenantColors?.cardBackground || '#FFFFFF'}
        display={'flex'}
        flexDirection="column"
        gap={2}
        flex={1}
        padding={2}
      >
        <GenericHeader
          title={isEditMode ? 'Edit User' : 'Create User'}
          onBackClick={handleCancel}
          isMobile={isMobile}
        />

        <CustomTabs tabs={tabs} value={tabIndex} onChange={handleTabChange} />

        {tabIndex === 0 && (
          <Box display={'flex'} flexDirection="column" gap={2} flex={1}>
            <Typography variant="subtitle1" gutterBottom>
              User Details
            </Typography>

            <Box
              display={'grid'}
              gridTemplateColumns={{
                xs: '1fr',
                sm: 'repeat(2,1fr)',
                md: 'repeat(2, 1fr)',
              }}
              p={3}
              gap={3}
              sx={{
                backgroundColor: tenantColors?.backgroundTertiary || '#F8FAFC',
                borderRadius: '16px',
                border: `1px solid ${tenantColors?.borderColor || '#E2E8F0'}`
              }}
            >
              <InputField
                label="Username"
                name="userName"
                value={form.userName}
                onChange={handleInputChange('userName')}
                required
                error={!!errors.userName}
                helperText={errors.userName || '3-50 characters'}
                placeholder="Enter username"
              />
              <InputField
                label="Email"
                name="email"
                value={form.email}
                onChange={handleInputChange('email')}
                required
                error={!!errors.email}
                helperText={errors.email || 'Valid email format'}
                placeholder="Enter email"
              />
              <InputField
                label="First Name"
                name="firstName"
                value={form.firstName}
                onChange={handleInputChange('firstName')}
                required
                error={!!errors.firstName}
                helperText={errors.firstName || 'Max 100 characters'}
                placeholder="Enter first name"
              />
              <InputField
                label="Last Name"
                name="lastName"
                value={form.lastName}
                onChange={handleInputChange('lastName')}
                required
                error={!!errors.lastName}
                helperText={errors.lastName || 'Max 100 characters'}
                placeholder="Enter last name"
              />
              <InputField
                label="Tenant ID"
                name="tenantId"
                value={form.tenantId}
                onChange={handleInputChange('tenantId')}
                required
                error={!!errors.tenantId}
                helperText={errors.tenantId || (initialTenantId ? "Tenant is pre-selected" : "Required")}
                disabled={!!initialTenantId}
                allowOnlyNumbers
                placeholder="Enter tenant ID"
              />
            </Box>
          </Box>
        )}

        {tabIndex === 1 && (
          <Box display={'flex'} flexDirection="column" gap={2} flex={1}>
            <Typography variant="subtitle1" gutterBottom>
              Password Settings
            </Typography>

            <Box
              display={'grid'}
              gridTemplateColumns={{
                xs: '1fr',
                sm: 'repeat(2,1fr)',
                md: 'repeat(2, 1fr)',
              }}
              p={3}
              gap={3}
              sx={{
                backgroundColor: tenantColors?.backgroundTertiary || '#F8FAFC',
                borderRadius: '16px',
                border: `1px solid ${tenantColors?.borderColor || '#E2E8F0'}`
              }}
            >
              <InputField
                label="Password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleInputChange('password')}
                required={!isEditMode}
                error={!!errors.password}
                helperText={
                  errors.password ||
                  (isEditMode ? "Leave empty to keep current password" : "Minimum 8 characters")
                }
                placeholder={isEditMode ? "Leave empty to keep current password" : "Enter password"}
              />
              <InputField
                label="Confirm Password"
                name="confirmPassword"
                type="password"
                value={form.confirmPassword}
                onChange={handleInputChange('confirmPassword')}
                required={!isEditMode}
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword || (isEditMode ? "Leave empty to keep current password" : undefined)}
                placeholder={isEditMode ? "Leave empty to keep current password" : "Confirm password"}
              />
            </Box>
          </Box>
        )}

        {tabIndex === 2 && (
          <Box display={'flex'} flexDirection="column" gap={2} flex={1}>
            <Typography variant="subtitle1" gutterBottom>
              Roles & Permissions
            </Typography>

            <Box
              display={'grid'}
              gridTemplateColumns={{
                xs: '1fr',
                sm: 'repeat(2,1fr)',
                md: 'repeat(2, 1fr)',
              }}
              p={3}
              gap={3}
              sx={{
                backgroundColor: tenantColors?.backgroundTertiary || '#F8FAFC',
                borderRadius: '16px',
                border: `1px solid ${tenantColors?.borderColor || '#E2E8F0'}`
              }}
            >
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 500 }}>
                  Roles (Optional)
                </Typography>
                <Button
                  variant="outlined"
                  onClick={handleOpenRolesDialog}
                  fullWidth
                  sx={{
                    justifyContent: 'flex-start',
                    padding: { xs: '8px 12px', sm: '10px 16px' },
                    textTransform: 'none',
                    borderColor: form.roles.length > 0 ? (tenantColors?.primary || '#1976d2') : '#ccc',
                    color: form.roles.length > 0 ? (tenantColors?.primary || '#1976d2') : 'inherit',
                  }}
                >
                  {form.roles.length > 0
                    ? `${form.roles.length} role(s) selected: ${form.roles
                        .map((role) => availableRoles.find((option) => option.value === role)?.label || formatRoleLabel(role))
                        .join(', ')}`
                    : 'Select Roles (Optional)'}
                </Button>
                {form.roles.length > 0 && (
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                    {isAdminRole ? "Admin role bypasses all permission checks" : "Click to modify selected roles"}
                  </Typography>
                )}
                {form.roles.length === 0 && (
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                    If empty, user will have no role
                  </Typography>
                )}
              </Box>
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 500 }}>
                  Permissions {isAdminRole && <span style={{ color: tenantColors?.primary || '#1976d2', fontSize: '0.875rem' }}>(Ignored for admin users)</span>}
                </Typography>
                <Button
                  variant="outlined"
                  onClick={handleOpenPermissionsDialog}
                  disabled={isAdminRole}
                  fullWidth
                  sx={{
                    justifyContent: 'flex-start',
                    padding: { xs: '8px 12px', sm: '10px 16px' },
                    textTransform: 'none',
                    borderColor: form.permissions.length > 0 ? (tenantColors?.primary || '#1976d2') : '#ccc',
                    color: form.permissions.length > 0 ? (tenantColors?.primary || '#1976d2') : 'inherit',
                  }}
                >
                  {form.permissions.length > 0
                    ? `${form.permissions.length} permission(s) selected`
                    : 'Select Permissions (Optional)'}
                </Button>
                {form.permissions.length > 0 && !isAdminRole && (
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                    Click to modify selected permissions
                  </Typography>
                )}
                {form.permissions.length === 0 && !isAdminRole && (
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                    If empty, default permissions will be assigned
                  </Typography>
                )}
              </Box>
              {isBranchManager && (
                <Box>
                  <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 500 }}>
                    Managed Branches
                  </Typography>
                  <Button
                    variant="outlined"
                    onClick={handleOpenBranchesDialog}
                    fullWidth
                    sx={{
                      justifyContent: 'flex-start',
                      padding: { xs: '8px 12px', sm: '10px 16px' },
                      textTransform: 'none',
                      borderColor: form.managedBranchIds.length > 0 ? (tenantColors?.primary || '#1976d2') : '#ccc',
                      color: form.managedBranchIds.length > 0 ? (tenantColors?.primary || '#1976d2') : 'inherit',
                    }}
                  >
                    {form.managedBranchIds.length > 0
                      ? `${form.managedBranchIds.length} branch(es) selected`
                      : 'Select Branches'}
                  </Button>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                    Select branches this user will manage
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
        )}

        <ActionButtons
          onCancel={handleCancel}
          onClear={handleClear}
          onSave={handleSubmit}
          onNext={handleNext}
          isLastTab={tabIndex === tabs.length - 1}
          isSaveDisabled={submitting}
        />

        <SnackbarComponentMUI
          open={snackbar.open}
          message={snackbar.message}
          severity={snackbar.severity}
          handleClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        />

        {/* Branches Selection Dialog */}
        <Dialog
          open={branchesDialogOpen}
          onClose={handleCloseBranchesDialog}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: { borderRadius: '8px' },
          }}
        >
          <DialogTitle
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: { xs: '16px', sm: '20px' },
              borderBottom: '1px solid #E0E0E0',
            }}
          >
            <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
              Select Branches
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {tempBranches.length} selected
            </Typography>
          </DialogTitle>
          <DialogContent sx={{ padding: { xs: '16px', sm: '20px' } }}>
            {/* Search Field */}
            <TextField
              fullWidth
              size="small"
              placeholder="Search branches..."
              value={branchSearch}
              onChange={(e) => setBranchSearch(e.target.value)}
              sx={{ mb: 2 }}
              InputProps={{
                sx: {
                  borderRadius: '4px',
                },
              }}
            />

            {/* Select All Button */}
            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Button
                size="small"
                onClick={handleSelectAllBranches}
                sx={{ textTransform: 'none' }}
              >
                {getSortedAndFilteredBranches().every((b) => tempBranches.includes(b.branchId || b.id))
                  ? 'Deselect All'
                  : 'Select All'}
              </Button>
            </Box>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, maxHeight: '300px', overflowY: 'auto' }}>
              {getSortedAndFilteredBranches().length === 0 ? (
                <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 2 }}>
                  No branches found
                </Typography>
              ) : (
                getSortedAndFilteredBranches().map((branch) => {
                  const branchId = branch.branchId || branch.id;
                  const branchName = branch.branchName || branch.name || `Branch ${branchId}`;
                  return (
                    <FormControlLabel
                      key={branchId}
                      control={
                        <Checkbox
                          checked={tempBranches.includes(branchId)}
                          onChange={() => handleToggleBranch(branchId)}
                          size="small"
                          sx={{ padding: '4px' }}
                        />
                      }
                      label={
                        <Typography variant="body1" sx={{ fontWeight: 500, fontSize: '0.9375rem' }}>
                          {branchName}
                        </Typography>
                      }
                      sx={{
                        margin: 0,
                        padding: '8px 12px',
                        borderRadius: '4px',
                        border: '1px solid #E0E0E0',
                        '&:hover': {
                          backgroundColor: '#F5F5F5',
                          borderColor: '#1976d2',
                        },
                      }}
                    />
                  );
                })
              )}
            </Box>
          </DialogContent>
          <DialogActions
            sx={{
              padding: { xs: '12px 16px', sm: '16px 20px' },
              borderTop: '1px solid #E0E0E0',
              gap: 1,
            }}
          >
            <Button onClick={handleCloseBranchesDialog} variant="outlined" sx={{ textTransform: 'none' }}>Cancel</Button>
            <Button onClick={handleSaveBranches} variant="contained" sx={{ textTransform: 'none' }}>Save ({tempBranches.length})</Button>
          </DialogActions>
        </Dialog>

        {/* Roles Selection Dialog */}
        <Dialog
          open={rolesDialogOpen}
          onClose={handleCloseRolesDialog}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: '8px',
            },
          }}
        >
          <DialogTitle
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: { xs: '16px', sm: '20px' },
              borderBottom: '1px solid #E0E0E0',
            }}
          >
            <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
              Select Roles
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {tempRoles.length} selected
            </Typography>
          </DialogTitle>
          <DialogContent sx={{ padding: { xs: '16px', sm: '20px' } }}>
            {/* Select All Button */}
            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Button
                size="small"
                onClick={handleSelectAllRoles}
                sx={{ textTransform: 'none' }}
              >
                {availableRoles.every((option) => tempRoles.includes(option.value))
                  ? 'Deselect All'
                  : 'Select All'}
              </Button>
            </Box>

            <Divider sx={{ mb: 2 }} />

            {/* Roles List */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {availableRoles.map((option) => (
                <FormControlLabel
                  key={option.value}
                  control={
                    <Checkbox
                      checked={tempRoles.includes(option.value)}
                      onChange={() => handleToggleRole(option.value)}
                      size="small"
                      sx={{
                        padding: '4px',
                      }}
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="body1" sx={{ fontWeight: 500, fontSize: '0.9375rem' }}>
                        {option.label}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                        {option.value === 'admin'
                          ? 'Full system access, bypasses all permission checks'
                          : option.description || 'User role'}
                      </Typography>
                    </Box>
                  }
                  sx={{
                    margin: 0,
                    padding: '8px 12px',
                    borderRadius: '4px',
                    border: '1px solid #E0E0E0',
                    '&:hover': {
                      backgroundColor: '#F5F5F5',
                      borderColor: '#1976d2',
                    },
                  }}
                />
              ))}
            </Box>
          </DialogContent>
          <DialogActions
            sx={{
              padding: { xs: '12px 16px', sm: '16px 20px' },
              borderTop: '1px solid #E0E0E0',
              gap: 1,
            }}
          >
            <Button
              onClick={handleCloseRolesDialog}
              variant="outlined"
              sx={{
                textTransform: 'none',
                padding: { xs: '6px 16px', sm: '8px 20px' },
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveRoles}
              variant="contained"
              sx={{
                textTransform: 'none',
                padding: { xs: '6px 16px', sm: '8px 20px' },
              }}
            >
              Save ({tempRoles.length})
            </Button>
          </DialogActions>
        </Dialog>

        {/* Permissions Selection Dialog */}
        <Dialog
          open={permissionsDialogOpen}
          onClose={handleClosePermissionsDialog}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: '8px',
              maxHeight: '80vh',
            },
          }}
        >
          <DialogTitle
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: { xs: '16px', sm: '20px' },
              borderBottom: '1px solid #E0E0E0',
            }}
          >
            <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
              Select Permissions
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {tempPermissions.length} selected
            </Typography>
          </DialogTitle>
          <DialogContent sx={{ padding: { xs: '16px', sm: '20px' } }}>
            {/* Search Field */}
            <TextField
              fullWidth
              size="small"
              placeholder="Search permissions..."
              value={permissionSearch}
              onChange={(e) => setPermissionSearch(e.target.value)}
              sx={{ mb: 2 }}
              InputProps={{
                sx: {
                  borderRadius: '4px',
                },
              }}
            />

            {/* Select All Button */}
            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Button
                size="small"
                onClick={handleSelectAllPermissions}
                sx={{ textTransform: 'none' }}
              >
                {getFilteredPermissions().every((p) => tempPermissions.includes(p))
                  ? 'Deselect All'
                  : 'Select All'}
              </Button>
            </Box>

            <Divider sx={{ mb: 2 }} />

            {/* Permissions by Resource */}
            <Box
              sx={{
                maxHeight: '400px',
                overflowY: 'auto',
                pr: 1,
              }}
              className="custom-scrollbar"
            >
              {Object.entries(getFilteredPermissionsByResource()).map(([resource, perms]) => (
                <Box key={resource} sx={{ mb: 3 }}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 600,
                      mb: 1,
                      color: '#1976d2',
                      fontSize: '0.9375rem',
                    }}
                  >
                    {resource}
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    {perms.map((permission) => (
                      <FormControlLabel
                        key={permission}
                        control={
                          <Checkbox
                            checked={tempPermissions.includes(permission)}
                            onChange={() => handleTogglePermission(permission)}
                            size="small"
                            sx={{
                              padding: '4px',
                            }}
                          />
                        }
                        label={
                          <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                            {permission}
                          </Typography>
                        }
                        sx={{
                          margin: 0,
                          padding: '4px 8px',
                          borderRadius: '4px',
                          '&:hover': {
                            backgroundColor: '#F5F5F5',
                          },
                        }}
                      />
                    ))}
                  </Box>
                </Box>
              ))}
              {Object.keys(getFilteredPermissionsByResource()).length === 0 && (
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: 4,
                    color: 'text.secondary',
                  }}
                >
                  <Typography variant="body2">No permissions found</Typography>
                </Box>
              )}
            </Box>
          </DialogContent>
          <DialogActions
            sx={{
              padding: { xs: '12px 16px', sm: '16px 20px' },
              borderTop: '1px solid #E0E0E0',
              gap: 1,
            }}
          >
            <Button
              onClick={handleClosePermissionsDialog}
              variant="outlined"
              sx={{
                textTransform: 'none',
                padding: { xs: '6px 16px', sm: '8px 20px' },
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSavePermissions}
              variant="contained"
              sx={{
                textTransform: 'none',
                padding: { xs: '6px 16px', sm: '8px 20px' },
              }}
            >
              Save ({tempPermissions.length})
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LoadingOverlay>
  );
};

export default AdminCreateUser;

