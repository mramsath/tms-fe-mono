import { useEffect, useState } from 'react';
import { isGoogleMapsEnabledForTransport } from '../utils/googleMapsLoader.js';
import { SETUP_PARAMS_CHANGED_EVENT } from '../utils/setupParameterStore.js';

export const useGoogleMapsEnabled = () => {
  const [enabled, setEnabled] = useState(() => isGoogleMapsEnabledForTransport());

  useEffect(() => {
    const refresh = () => setEnabled(isGoogleMapsEnabledForTransport());
    refresh();
    window.addEventListener(SETUP_PARAMS_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(SETUP_PARAMS_CHANGED_EVENT, refresh);
  }, []);

  return enabled;
};

export default useGoogleMapsEnabled;
