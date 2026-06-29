export const prettifyRole = (role) => {
  if (role == null) return '';

  const raw = String(role).trim();
  if (!raw) return '';

  const lower = raw.toLowerCase();
  const overrides = {
    superadmin: 'Super Admin',
    'branch-manager': 'Branch Manager',
    driver: 'Driver',
  };

  if (overrides[lower]) return overrides[lower];

  return raw
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map((word) =>
      word ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() : ''
    )
    .join(' ');
};

