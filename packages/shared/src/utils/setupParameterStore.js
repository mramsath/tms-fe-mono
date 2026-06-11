import {
  SETUP_PARAM_DEFAULTS,
  getSetupParameterDefault,
} from '../constants/setupParameterDefinitions.js';

export const SETUP_PARAMS_STORAGE_PREFIX = 'tms_setup_params';
export const SETUP_PARAMS_CHANGED_EVENT = 'tms-setup-params-changed';

const getStorageKey = (tenantId) =>
  `${SETUP_PARAMS_STORAGE_PREFIX}_${tenantId || 'default'}`;

export const getTenantSetupParams = (tenantId) => {
  if (typeof window === 'undefined') return {};

  try {
    const raw = window.localStorage.getItem(getStorageKey(tenantId));
    return raw ? JSON.parse(raw) : {};
  } catch (error) {
    console.error('Failed to read setup parameters from localStorage:', error);
    return {};
  }
};

export const getSetupParameterValue = (tenantId, paramKey, fallback = null) => {
  const stored = getTenantSetupParams(tenantId);
  if (stored[paramKey] !== undefined && stored[paramKey] !== null) {
    return stored[paramKey];
  }

  if (fallback !== null && fallback !== undefined) {
    return fallback;
  }

  return getSetupParameterDefault(paramKey);
};

export const setSetupParameterValue = (tenantId, paramKey, value) => {
  const current = getTenantSetupParams(tenantId);
  const next = {
    ...current,
    [paramKey]: value,
  };

  window.localStorage.setItem(getStorageKey(tenantId), JSON.stringify(next));
  window.dispatchEvent(
    new CustomEvent(SETUP_PARAMS_CHANGED_EVENT, {
      detail: { tenantId, paramKey, value, params: next },
    })
  );

  return next;
};

export const setSetupParameterValues = (tenantId, updates = {}) => {
  const current = getTenantSetupParams(tenantId);
  const next = {
    ...current,
    ...updates,
  };

  window.localStorage.setItem(getStorageKey(tenantId), JSON.stringify(next));
  window.dispatchEvent(
    new CustomEvent(SETUP_PARAMS_CHANGED_EVENT, {
      detail: { tenantId, params: next },
    })
  );

  return next;
};

export const resetSetupParameterValues = (tenantId, paramKeys = []) => {
  const current = getTenantSetupParams(tenantId);
  const next = { ...current };

  paramKeys.forEach((paramKey) => {
    if (SETUP_PARAM_DEFAULTS[paramKey] !== undefined) {
      next[paramKey] = SETUP_PARAM_DEFAULTS[paramKey];
    } else {
      delete next[paramKey];
    }
  });

  window.localStorage.setItem(getStorageKey(tenantId), JSON.stringify(next));
  window.dispatchEvent(
    new CustomEvent(SETUP_PARAMS_CHANGED_EVENT, {
      detail: { tenantId, params: next },
    })
  );

  return next;
};

export const getActiveTenantId = () => {
  if (typeof window === 'undefined') return 'default';
  return window.localStorage.getItem('tenantId') || 'default';
};

export const readSetupParameter = (paramKey, fallback = null) =>
  getSetupParameterValue(getActiveTenantId(), paramKey, fallback);
