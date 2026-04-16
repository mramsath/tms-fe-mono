import { coreApiClient } from '@tms/shared';

const COLOR_LIST_ENDPOINTS = ['/v1/colors', '/v1/colors/all'];
const COLOR_CREATE_ENDPOINTS = ['/v1/colors', '/v1/colors/create'];
const COLOR_UPDATE_ENDPOINTS = (id) => [
  `/v1/colors/${id}`,
  `/v1/colors/update/${id}`,
];
const COLOR_DELETE_ENDPOINTS = (id) => [
  `/v1/colors/${id}`,
  `/v1/colors/delete/${id}`,
];

const isRetryableShapeError = (error) => {
  const status = error?.response?.status;
  if ([400, 404, 405, 409, 422].includes(status)) return true;

  const message = `${error?.response?.data?.message || error?.message || ''}`.toLowerCase();
  return (
    message.includes('validation') ||
    message.includes('unknown field') ||
    message.includes('cannot deserialize') ||
    message.includes('mismatch')
  );
};

const normalizeColorCode = (value = '') => {
  const raw = value.toString().trim();
  if (!raw) return '';

  const rgbMatch = raw.match(
    /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i
  );
  if (rgbMatch) {
    const r = Number(rgbMatch[1]);
    const g = Number(rgbMatch[2]);
    const b = Number(rgbMatch[3]);
    if ([r, g, b].some((item) => Number.isNaN(item) || item < 0 || item > 255)) {
      return raw;
    }
    const toHex = (num) => num.toString(16).padStart(2, '0').toUpperCase();
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  const hex = raw.startsWith('#') ? raw.slice(1) : raw;
  if (/^[0-9a-fA-F]{3}$/.test(hex)) {
    const expanded = hex
      .split('')
      .map((char) => char + char)
      .join('')
      .toUpperCase();
    return `#${expanded}`;
  }

  if (/^[0-9a-fA-F]{6}$/.test(hex)) {
    return `#${hex.toUpperCase()}`;
  }

  return raw;
};

const extractRgb = (normalizedColorCode = '') => {
  const hex = normalizedColorCode.startsWith('#')
    ? normalizedColorCode.slice(1)
    : normalizedColorCode;

  if (!/^[0-9A-F]{6}$/.test(hex)) return null;

  return {
    red: parseInt(hex.slice(0, 2), 16),
    green: parseInt(hex.slice(2, 4), 16),
    blue: parseInt(hex.slice(4, 6), 16),
  };
};

const toArray = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.colors)) return payload.colors;
  if (Array.isArray(payload?.colorDTOs?.content)) return payload.colorDTOs.content;
  return [];
};

export const getPackageColors = async () => {
  let lastError;

  for (const endpoint of COLOR_LIST_ENDPOINTS) {
    try {
      const response = await coreApiClient.get(endpoint);
      return toArray(response?.data);
    } catch (error) {
      lastError = error;
      if (!isRetryableShapeError(error)) {
        break;
      }
    }
  }

  throw lastError;
};

const getPayloadVariants = ({ name, colorCode }) => {
  const normalizedColorCode = normalizeColorCode(colorCode);
  const hexWithoutPrefix = normalizedColorCode.replace(/^#/, '');
  const rgb = extractRgb(normalizedColorCode);

  const variants = [
    { name, colorCode: normalizedColorCode },
    { name, colorCode: hexWithoutPrefix },
    { name, code: normalizedColorCode },
    { name, code: hexWithoutPrefix },
    { name, hexCode: normalizedColorCode },
    { name, hexCode: hexWithoutPrefix },
    { colorName: name, colorCode: normalizedColorCode },
    { colorName: name, colorCode: hexWithoutPrefix },
    { value: name, colorCode: normalizedColorCode },
    { value: name, colorCode: hexWithoutPrefix },
  ];

  if (rgb) {
    variants.push(
      { name, red: rgb.red, green: rgb.green, blue: rgb.blue },
      {
        colorName: name,
        colorCode: normalizedColorCode,
        red: rgb.red,
        green: rgb.green,
        blue: rgb.blue,
      }
    );
  }

  return variants;
};

export const createPackageColor = async (payload) => {
  let lastError;

  for (const endpoint of COLOR_CREATE_ENDPOINTS) {
    for (const variant of getPayloadVariants(payload)) {
      try {
        const response = await coreApiClient.post(endpoint, variant);
        return response?.data;
      } catch (error) {
        lastError = error;
        if (!isRetryableShapeError(error)) {
          break;
        }
      }
    }
    if (lastError && !isRetryableShapeError(lastError)) {
      break;
    }
  }

  throw lastError;
};

export const updatePackageColor = async (id, payload) => {
  let lastError;

  for (const endpoint of COLOR_UPDATE_ENDPOINTS(id)) {
    for (const variant of getPayloadVariants(payload)) {
      try {
        const response = await coreApiClient.put(endpoint, variant);
        return response?.data;
      } catch (error) {
        lastError = error;
        if (!isRetryableShapeError(error)) {
          break;
        }
      }
    }
    if (lastError && !isRetryableShapeError(lastError)) {
      break;
    }
  }

  throw lastError;
};

export const deletePackageColor = async (id) => {
  let lastError;

  for (const endpoint of COLOR_DELETE_ENDPOINTS(id)) {
    try {
      const response = await coreApiClient.delete(endpoint);
      return response?.data;
    } catch (error) {
      lastError = error;
      if (!isRetryableShapeError(error)) {
        break;
      }
    }
  }

  throw lastError;
};
