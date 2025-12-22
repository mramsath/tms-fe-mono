import {
  dutyOptions,
  vehicleCategoryOptions,
  vehicleTypeOptions,
  brandOptions,
  modelOptions,
  fuelTypeOptions,
  cargoTypeOptions,
} from '../constants/vehicleOptions';

// Reusable humanize helper
export function humanizeValue(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  if (Array.isArray(value)) return value.map(humanizeValue).join(', ');
  if (typeof value !== 'string') return String(value);

  if (/^[A-Z+\-]{1,3}$/.test(value)) return value;

  return value
    .replace(/[_-]+/g, ' ')
    .split(' ')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w))
    .join(' ');
}

export function getLabelFromList(list, value) {
  if (value === null || value === undefined) return null;
  if (!list) return humanizeValue(value);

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

// Vehicle-specific convenience helpers
export const getDutyLabel = (v) => getLabelFromList(dutyOptions, v);
export const getVehicleCategoryLabel = (v) =>
  getLabelFromList(vehicleCategoryOptions, v);
export const getVehicleTypeLabel = (v) =>
  getLabelFromList(vehicleTypeOptions, v);
export const getBrandLabel = (v) => getLabelFromList(brandOptions, v);
export const getModelLabel = (v) => getLabelFromList(modelOptions, v);
export const getFuelTypeLabel = (v) => getLabelFromList(fuelTypeOptions, v);
export const getCargoTypeLabel = (v) => getLabelFromList(cargoTypeOptions, v);
export const getActiveLabel = (v) =>
  typeof v === 'boolean'
    ? v
      ? 'Active'
      : 'Inactive'
    : getLabelFromList(
        [
          { label: 'Active', value: 'true' },
          { label: 'Inactive', value: 'false' },
        ],
        v
      );
