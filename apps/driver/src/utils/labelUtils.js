import {
  eligibleVehicles,
  healthConditions,
  drivingLicenseTypes,
  genderList,
  bloodGroups,
  statusList,
} from '../constants/driverOptions';

// Convert machine-friendly value into human-friendly label
export function humanizeValue(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  if (Array.isArray(value)) return value.map(humanizeValue).join(', ');
  if (typeof value !== 'string') return String(value);

  // Keep short codes such as blood groups intact
  if (/^[A-Z+\-]{1,3}$/.test(value)) return value;

  return value
    .replace(/[_-]+/g, ' ')
    .split(' ')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w))
    .join(' ');
}

// Try to find a label in a list of {label, value} or simple string list
export function getLabelFromList(list, value) {
  if (value === null || value === undefined) return null;
  if (!list) return humanizeValue(value);

  // handle arrays
  if (Array.isArray(value)) {
    return value
      .map((v) => getLabelFromList(list, v) || humanizeValue(v))
      .join(', ');
  }

  const found = list.find((item) => {
    if (typeof item === 'string') return item === value;
    return item.value === value || item.label === value;
  });

  if (found)
    return typeof found === 'string'
      ? humanizeValue(found)
      : found.label || humanizeValue(found.value || found.label);

  return humanizeValue(value);
}

export function getLabelsForValues(list, values) {
  if (!values) return '';
  if (Array.isArray(values))
    return values.map((v) => getLabelFromList(list, v)).join(', ');
  return getLabelFromList(list, values);
}

// Convenience helpers for driver domain
export const getVehicleLabel = (v) => getLabelFromList(eligibleVehicles, v);
export const getHealthLabel = (v) => getLabelFromList(healthConditions, v);
export const getLicenseTypeLabel = (v) =>
  getLabelFromList(drivingLicenseTypes, v);
export const getGenderLabel = (v) => getLabelFromList(genderList, v);
export const getBloodGroupLabel = (v) => getLabelFromList(bloodGroups, v);
export const getStatusLabel = (v) => {
  if (typeof v === 'boolean') return v ? 'Active' : 'Inactive';
  return getLabelFromList(statusList, v);
};
