import { useCallback, useEffect, useState } from 'react';
import { getSetupParameterDefault } from '../constants/setupParameterDefinitions.js';
import {
  SETUP_PARAMS_CHANGED_EVENT,
  ensureTenantSetupParametersLoaded,
  getActiveTenantId,
  getSetupParameterValue,
  setSetupParameterValue,
} from '../utils/setupParameterStore.js';

export const useSetupParameter = (paramKey, fallback = null) => {
  const tenantId = getActiveTenantId();
  const resolvedFallback =
    fallback !== null && fallback !== undefined
      ? fallback
      : getSetupParameterDefault(paramKey);

  const readValue = useCallback(
    () => getSetupParameterValue(tenantId, paramKey, resolvedFallback),
    [tenantId, paramKey, resolvedFallback]
  );

  const [value, setValue] = useState(readValue);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    ensureTenantSetupParametersLoaded(tenantId)
      .then(() => {
        if (!cancelled) {
          setValue(readValue());
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setValue(readValue());
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [tenantId, readValue]);

  useEffect(() => {
    const handleChange = (event) => {
      const detail = event.detail || {};
      if (detail.tenantId && detail.tenantId !== tenantId) return;
      setValue(readValue());
    };

    window.addEventListener(SETUP_PARAMS_CHANGED_EVENT, handleChange);
    return () =>
      window.removeEventListener(SETUP_PARAMS_CHANGED_EVENT, handleChange);
  }, [readValue, tenantId]);

  const updateValue = useCallback(
    async (nextValue) => {
      await setSetupParameterValue(tenantId, paramKey, nextValue);
      setValue(nextValue);
    },
    [tenantId, paramKey]
  );

  return [value, updateValue, loading];
};

export default useSetupParameter;
