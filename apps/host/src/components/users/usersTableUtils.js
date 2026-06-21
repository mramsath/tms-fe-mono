export const getPermissionsCount = (user) => {
  const perms = user?.permissions;
  if (Array.isArray(perms)) return perms.length;
  return 0;
};

export const getPermissionsList = (user) => {
  const perms = user?.permissions;
  if (Array.isArray(perms)) return perms.filter(Boolean);
  return [];
};

export const getUserEmail = (user) =>
  String(user?.email || '').toLowerCase();

export const getUserDisplayName = (user) => {
  if (user?.firstName && user?.lastName) {
    return `${user.firstName} ${user.lastName}`.toLowerCase();
  }

  return String(
    user?.firstName ||
      user?.lastName ||
      user?.userName ||
      user?.username ||
      user?.email ||
      ''
  ).toLowerCase();
};

export const getUserStatusValue = (user) => (user?.enabled ? 1 : 0);

export const getUserBranchDisplay = (user) => {
  if (user?.branchName) {
    return String(user.branchName).toLowerCase();
  }

  const branches = user?.branchList || user?.assignedBranches || [];
  if (!Array.isArray(branches)) return '';

  return branches
    .map((branch) =>
      typeof branch === 'string'
        ? branch
        : branch?.name || branch?.branchName || branch?.branchCode
    )
    .filter(Boolean)
    .join(', ')
    .toLowerCase();
};

export const compareUsers = (a, b, sortField, sortDirection) => {
  let comparison = 0;

  switch (sortField) {
    case 'branch':
      comparison =
        getUserBranchDisplay(a).localeCompare(getUserBranchDisplay(b)) ||
        getUserEmail(a).localeCompare(getUserEmail(b));
      break;
    case 'user':
      comparison =
        getUserDisplayName(a).localeCompare(getUserDisplayName(b)) ||
        getUserEmail(a).localeCompare(getUserEmail(b));
      break;
    case 'email':
      comparison = getUserEmail(a).localeCompare(getUserEmail(b));
      break;
    case 'permissions':
      comparison =
        getPermissionsCount(a) - getPermissionsCount(b) ||
        getUserEmail(a).localeCompare(getUserEmail(b));
      break;
    case 'status':
      comparison =
        getUserStatusValue(a) - getUserStatusValue(b) ||
        getUserEmail(a).localeCompare(getUserEmail(b));
      break;
    default:
      comparison = getUserEmail(a).localeCompare(getUserEmail(b));
  }

  return sortDirection === 'desc' ? -comparison : comparison;
};

export const sortUsers = (users, sortField, sortDirection) =>
  [...users].sort((a, b) => compareUsers(a, b, sortField, sortDirection));

export const toggleSort = (currentField, currentDirection, nextField) => {
  if (currentField === nextField) {
    return {
      sortField: nextField,
      sortDirection: currentDirection === 'asc' ? 'desc' : 'asc',
    };
  }

  return { sortField: nextField, sortDirection: 'asc' };
};
