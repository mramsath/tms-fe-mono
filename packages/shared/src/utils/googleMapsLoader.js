import {
  getActiveTenantId,
  getSetupParameterValue,
} from './setupParameterStore.js';
import {
  SETUP_PARAM_KEYS,
  SETUP_PARAM_DEFAULTS,
} from '../constants/setupParameterDefinitions.js';

let loadPromise = null;
let loadedApiKey = null;

export function getGoogleMapsApiKey(tenantId = getActiveTenantId()) {
  const fromSetup = getSetupParameterValue(
    tenantId,
    SETUP_PARAM_KEYS.GOOGLE_MAPS_API_KEY,
    SETUP_PARAM_DEFAULTS[SETUP_PARAM_KEYS.GOOGLE_MAPS_API_KEY] ?? ''
  );

  const envKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  return String(fromSetup || envKey || '').trim();
}

export function isGoogleMapsConfigured(tenantId = getActiveTenantId()) {
  return Boolean(getGoogleMapsApiKey(tenantId));
}

export function isGoogleMapsEnabledForTransport(tenantId = getActiveTenantId()) {
  const enabled = getSetupParameterValue(
    tenantId,
    SETUP_PARAM_KEYS.GOOGLE_MAPS_ENABLED,
    SETUP_PARAM_DEFAULTS[SETUP_PARAM_KEYS.GOOGLE_MAPS_ENABLED]
  );

  return Boolean(enabled) && isGoogleMapsConfigured(tenantId);
}

export function isGoogleMapsEnabledForGeofences(tenantId = getActiveTenantId()) {
  const provider = getSetupParameterValue(
    tenantId,
    SETUP_PARAM_KEYS.GEOFENCE_MAP_PROVIDER,
    SETUP_PARAM_DEFAULTS[SETUP_PARAM_KEYS.GEOFENCE_MAP_PROVIDER]
  );

  return provider === 'google_maps' && isGoogleMapsConfigured(tenantId);
}

export function resetGoogleMapsLoader() {
  loadPromise = null;
  loadedApiKey = null;

  if (typeof document !== 'undefined') {
    document
      .querySelectorAll('script[src*="maps.googleapis.com"]')
      .forEach((script) => script.remove());
  }
}

export function loadGoogleMapsAPI(options = {}) {
  const tenantId = options.tenantId || getActiveTenantId();
  const apiKey = getGoogleMapsApiKey(tenantId);

  if (!apiKey) {
    return Promise.reject(
      new Error(
        'Google Maps API key is not configured. Add it in Setup Parameters → Maps & Geofencing.'
      )
    );
  }

  if (loadedApiKey && loadedApiKey !== apiKey) {
    resetGoogleMapsLoader();
  }

  const libraries = options.libraries || 'places,drawing';
  const apiUrl = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=${libraries}`;

  if (
    loadPromise &&
    loadedApiKey === apiKey &&
    window.google?.maps?.places &&
    (libraries.includes('drawing') ? window.google.maps.drawing : true)
  ) {
    return loadPromise;
  }

  if (
    loadedApiKey === apiKey &&
    window.google?.maps?.places &&
    (libraries.includes('drawing') ? window.google.maps.drawing : true)
  ) {
    return Promise.resolve();
  }

  loadedApiKey = apiKey;

  loadPromise = new Promise((resolve, reject) => {
    document
      .querySelectorAll('script[src*="maps.googleapis.com"]')
      .forEach((script) => script.remove());

    const script = document.createElement('script');
    script.src = apiUrl;
    script.async = true;
    script.onload = () => {
      const drawingReady = libraries.includes('drawing')
        ? window.google?.maps?.drawing
        : true;

      if (window.google?.maps?.places && drawingReady) {
        resolve();
        return;
      }

      loadPromise = null;
      reject(new Error('Google Maps libraries not fully loaded'));
    };
    script.onerror = () => {
      loadPromise = null;
      loadedApiKey = null;
      reject(new Error('Failed to load Google Maps JavaScript API'));
    };
    document.head.appendChild(script);
  });

  return loadPromise;
}

if (typeof window !== 'undefined') {
  window.addEventListener('tms-setup-params-changed', (event) => {
    const paramKey = event.detail?.paramKey;
    if (
      !paramKey ||
      paramKey === SETUP_PARAM_KEYS.GOOGLE_MAPS_API_KEY ||
      paramKey === SETUP_PARAM_KEYS.GEOFENCE_MAP_PROVIDER ||
      paramKey === SETUP_PARAM_KEYS.GOOGLE_MAPS_ENABLED ||
      paramKey === SETUP_PARAM_KEYS.GOOGLE_MAPS_ROUTE_OPTIMIZATION_ENABLED ||
      paramKey === SETUP_PARAM_KEYS.GOOGLE_MAPS_DISTANCE_TIME_ENABLED
    ) {
      resetGoogleMapsLoader();
    }
  });
}
