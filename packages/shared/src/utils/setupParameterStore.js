import {
  SETUP_PARAM_DEFAULTS,
  getSetupParameterDefault,
} from '../constants/setupParameterDefinitions.js';
import {
  fetchTenantSetupParameters,
  patchTenantSetupParameter,
  resetTenantSetupParameters,
  saveTenantSetupParameters,
} from '../services/TenantSetupParameterService.js';

export const SETUP_PARAMS_STORAGE_PREFIX = 'tms_setup_params';
export const SETUP_PARAMS_CHANGED_EVENT = 'tms-setup-params-changed';

/** @type {Map<string, { parameters: Record<string, unknown>, overrides: Record<string, unknown>, loaded: boolean }>} */
const cacheByTenant = new Map();

/** @type {Map<string, Promise<Record<string, unknown>>>} */
const loadPromises = new Map();

const notifyChange = (tenantId, params, paramKey = null, value = undefined) => {
  if (typeof window === 'undefined') return;

  window.dispatchEvent(
    new CustomEvent(SETUP_PARAMS_CHANGED_EVENT, {
      detail: { tenantId, paramKey, value, params },
    })
  );
};

const BOOLEAN_PARAM_KEYS = new Set(
  Object.entries(SETUP_PARAM_DEFAULTS)
    .filter(([, value]) => typeof value === 'boolean')
    .map(([key]) => key)
);

const normalizeParameterValue = (paramKey, value) => {
  if (!BOOLEAN_PARAM_KEYS.has(paramKey)) {
    return value;
  }

  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true') return true;
    if (normalized === 'false') return false;
  }

  return Boolean(value);
};

const normalizeParameters = (parameters = {}) =>
  Object.fromEntries(
    Object.entries(parameters).map(([key, value]) => [
      key,
      normalizeParameterValue(key, value),
    ])
  );

const applyCache = (tenantId, data = {}) => {
  const parameters = normalizeParameters(data.parameters || {});
  cacheByTenant.set(tenantId, {
    parameters,
    overrides: data.overrides || {},
    loaded: true,
  });
  return parameters;
};

export const getActiveTenantId = () => {
  if (typeof window === 'undefined') return 'default';
  return window.localStorage.getItem('tenantId') || 'default';
};

export const getTenantSetupParams = (tenantId) => {
  const id = tenantId || getActiveTenantId();
  const cached = cacheByTenant.get(id);
  return cached?.parameters || {};
};

export const isTenantSetupParametersLoaded = (tenantId) => {
  const id = tenantId || getActiveTenantId();
  return Boolean(cacheByTenant.get(id)?.loaded);
};

export const getSetupParameterValue = (tenantId, paramKey, fallback = null) => {
  const id = tenantId || getActiveTenantId();
  const stored = getTenantSetupParams(id);

  if (stored[paramKey] !== undefined && stored[paramKey] !== null) {
    return normalizeParameterValue(paramKey, stored[paramKey]);
  }

  if (fallback !== null && fallback !== undefined) {
    return fallback;
  }

  return getSetupParameterDefault(paramKey);
};

export const loadTenantSetupParameters = async (tenantId) => {
  const id = tenantId || getActiveTenantId();
  if (!id || id === 'default') {
    return getTenantSetupParams(id);
  }

  const data = await fetchTenantSetupParameters({ resolved: true });
  const parameters = applyCache(id, data);
  notifyChange(id, parameters);
  return parameters;
};

export const ensureTenantSetupParametersLoaded = (tenantId) => {
  const id = tenantId || getActiveTenantId();

  if (!id || id === 'default') {
    return Promise.resolve(getTenantSetupParams(id));
  }

  if (cacheByTenant.get(id)?.loaded) {
    return Promise.resolve(getTenantSetupParams(id));
  }

  if (loadPromises.has(id)) {
    return loadPromises.get(id);
  }

  const promise = loadTenantSetupParameters(id)
    .catch((error) => {
      console.error('Failed to load tenant setup parameters:', error);
      return getTenantSetupParams(id);
    })
    .finally(() => {
      loadPromises.delete(id);
    });

  loadPromises.set(id, promise);
  return promise;
};

export const setSetupParameterValue = async (tenantId, paramKey, value) => {
  const id = tenantId || getActiveTenantId();
  await patchTenantSetupParameter(paramKey, value);
  return loadTenantSetupParameters(id);
};

export const setSetupParameterValues = async (tenantId, updates = {}) => {
  const id = tenantId || getActiveTenantId();
  const data = await saveTenantSetupParameters(updates);
  const parameters = applyCache(id, data);
  notifyChange(id, parameters);
  return parameters;
};

export const resetSetupParameterValues = async (tenantId, paramKeys = []) => {
  const id = tenantId || getActiveTenantId();
  const data = await resetTenantSetupParameters(paramKeys);
  const parameters = applyCache(id, data);
  notifyChange(id, parameters);
  return parameters;
};

export const readSetupParameter = (paramKey, fallback = null) =>
  getSetupParameterValue(getActiveTenantId(), paramKey, fallback);
