import { useEffect, useState } from 'react';
import { isGoogleMapsEnabledForTransport } from '../utils/googleMapsLoader.js';
import {
  SETUP_PARAMS_CHANGED_EVENT,
  ensureTenantSetupParametersLoaded,
  getActiveTenantId,
} from '../utils/setupParameterStore.js';

export const useGoogleMapsEnabled = () => {
  const [enabled, setEnabled] = useState(() => isGoogleMapsEnabledForTransport());

  useEffect(() => {
    let cancelled = false;
    const tenantId = getActiveTenantId();

    const refresh = () => {
      if (!cancelled) {
        setEnabled(isGoogleMapsEnabledForTransport(tenantId));
      }
    };

    ensureTenantSetupParametersLoaded(tenantId)
      .then(refresh)
      .catch(refresh);

    window.addEventListener(SETUP_PARAMS_CHANGED_EVENT, refresh);
    return () => {
      cancelled = true;
      window.removeEventListener(SETUP_PARAMS_CHANGED_EVENT, refresh);
    };
  }, []);

  return enabled;
};

export default useGoogleMapsEnabled;
