import { createUser } from '../services/UserService.js';

export const DRIVER_SYSTEM_ROLE = 'driver';

export const DRIVER_DEFAULT_READ_PERMISSIONS = [
  'transport_order:read',
  'product:read',
];

export const resolveDriverNameParts = ({
  firstName = '',
  lastName = '',
} = {}) => {
  const trimmedFirst = String(firstName || '').trim();
  const trimmedLast = String(lastName || '').trim();

  if (trimmedFirst && trimmedLast) {
    return { firstName: trimmedFirst, lastName: trimmedLast };
  }

  if (trimmedFirst) {
    const parts = trimmedFirst.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return {
        firstName: parts[0],
        lastName: parts.slice(1).join(' '),
      };
    }

    return { firstName: trimmedFirst, lastName: trimmedFirst };
  }

  if (trimmedLast) {
    return { firstName: trimmedLast, lastName: trimmedLast };
  }

  return { firstName: '', lastName: '' };
};

export const buildDriverSystemUserPayload = ({
  email,
  firstName,
  lastName,
  userName,
  password,
  tenantId,
}) => {
  const trimmedEmail = String(email || '').trim();
  const defaultUserName =
    trimmedEmail.includes('@') ? trimmedEmail.split('@')[0] : trimmedEmail;
  const resolvedNames = resolveDriverNameParts({ firstName, lastName });

  return {
    userName: String(userName || defaultUserName || '').trim(),
    email: trimmedEmail,
    firstName: resolvedNames.firstName,
    lastName: resolvedNames.lastName,
    password,
    tenantId: Number(tenantId),
    roles: [DRIVER_SYSTEM_ROLE],
    permissions: [...DRIVER_DEFAULT_READ_PERMISSIONS],
  };
};

export const createDriverSystemUser = async (params) => {
  const payload = buildDriverSystemUserPayload(params);
  return createUser(payload);
};
