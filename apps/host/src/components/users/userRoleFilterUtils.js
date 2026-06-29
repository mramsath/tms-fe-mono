export const USER_ROLE_FILTER_OPTIONS = [
  { value: 'ALL', label: 'All roles' },
  { value: 'admin', label: 'Admin' },
  { value: 'superadmin', label: 'Super Admin' },
  { value: 'standard', label: 'Standard' },
  { value: 'driver', label: 'Driver' },
  { value: 'branch-manager', label: 'Branch Manager' },
];

export const getUserRoles = (user) => {
  const roles = user?.realmRoles || user?.roles || [];
  if (!Array.isArray(roles)) return [];
  return roles.filter(
    (role) =>
      role && String(role).toLowerCase() !== 'default-roles-tms_dev'
  );
};

export const userMatchesRoleFilter = (user, roleFilter) => {
  if (!roleFilter || roleFilter === 'ALL') return true;
  const target = String(roleFilter).toLowerCase();
  return getUserRoles(user).some(
    (role) => String(role).toLowerCase() === target
  );
};

export const filterUsersByRole = (users = [], roleFilter = 'ALL') =>
  (users || []).filter((user) => userMatchesRoleFilter(user, roleFilter));
