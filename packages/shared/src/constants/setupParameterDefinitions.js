export const SETUP_PARAM_KEYS = {
  GEOFENCE_MAP_PROVIDER: 'GEOFENCE_MAP_PROVIDER',
  GOOGLE_MAPS_API_KEY: 'GOOGLE_MAPS_API_KEY',
  GOOGLE_MAPS_ENABLED: 'GOOGLE_MAPS_ENABLED',
  BRANCHES_DEFAULT_LIST_VIEW: 'BRANCHES_DEFAULT_LIST_VIEW',
  BRANCHES_SHOW_GEOFENCE_WARNINGS: 'BRANCHES_SHOW_GEOFENCE_WARNINGS',
  TRANSPORT_JOB_MAP_ENABLED: 'TRANSPORT_JOB_MAP_ENABLED',
  MANUAL_ORDER_STATUS_UPDATE_ENABLED: 'MANUAL_ORDER_STATUS_UPDATE_ENABLED',
  WIALON_AUTO_SYNC_ENABLED: 'WIALON_AUTO_SYNC_ENABLED',
  SYSTEM_DARK_MODE_DEFAULT: 'SYSTEM_DARK_MODE_DEFAULT',
};

export const SETUP_PARAM_DEFAULTS = {
  [SETUP_PARAM_KEYS.GEOFENCE_MAP_PROVIDER]: 'openstreetmap',
  [SETUP_PARAM_KEYS.GOOGLE_MAPS_API_KEY]: '',
  [SETUP_PARAM_KEYS.GOOGLE_MAPS_ENABLED]: false,
  [SETUP_PARAM_KEYS.BRANCHES_DEFAULT_LIST_VIEW]: true,
  [SETUP_PARAM_KEYS.BRANCHES_SHOW_GEOFENCE_WARNINGS]: true,
  [SETUP_PARAM_KEYS.TRANSPORT_JOB_MAP_ENABLED]: true,
  [SETUP_PARAM_KEYS.MANUAL_ORDER_STATUS_UPDATE_ENABLED]: false,
  [SETUP_PARAM_KEYS.WIALON_AUTO_SYNC_ENABLED]: false,
  [SETUP_PARAM_KEYS.SYSTEM_DARK_MODE_DEFAULT]: false,
};

export const MAP_PROVIDER_OPTIONS = [
  {
    value: 'openstreetmap',
    label: 'OpenStreetMap',
    description: 'Free map tiles. No API key required. Recommended for geofence drawing.',
  },
  {
    value: 'google_maps',
    label: 'Google Maps',
    description: 'Requires a valid Google Maps API key, billing, and Drawing library enabled.',
  },
];

export const SETUP_PARAMETER_SECTIONS = [
  {
    id: 'maps',
    label: 'Maps & Geofencing',
    description: 'Map providers used for geofence drawing and transport tracking views.',
    parameters: [
      {
        key: SETUP_PARAM_KEYS.GEOFENCE_MAP_PROVIDER,
        label: 'Geofence drawing map',
        type: 'select',
        options: MAP_PROVIDER_OPTIONS,
        helperText: 'Choose which map is used when creating geofences from branch forms.',
      },
      {
        key: SETUP_PARAM_KEYS.GOOGLE_MAPS_API_KEY,
        label: 'Google Maps API key',
        type: 'password',
        helperText:
          'Required when using Google Maps. Used for all Google map loads and geocoding requests in the app.',
        visibleWhen: (values) =>
          values[SETUP_PARAM_KEYS.GEOFENCE_MAP_PROVIDER] === 'google_maps' ||
          Boolean(values[SETUP_PARAM_KEYS.GOOGLE_MAPS_ENABLED]),
      },
      {
        key: SETUP_PARAM_KEYS.GOOGLE_MAPS_ENABLED,
        label: 'Enable Google Maps in transport job screens',
        type: 'boolean',
        helperText: 'Shows Google Maps on load / job tracking screens when a valid API key is configured.',
      },
    ],
  },
  {
    id: 'branches',
    label: 'Branches & Outlets',
    description: 'Branch list behaviour and geofence-related UI defaults.',
    parameters: [
      {
        key: SETUP_PARAM_KEYS.BRANCHES_DEFAULT_LIST_VIEW,
        label: 'Default to list view on branches page',
        type: 'boolean',
        helperText: 'When enabled, branches open in table/list view instead of card/grid view.',
      },
      {
        key: SETUP_PARAM_KEYS.BRANCHES_SHOW_GEOFENCE_WARNINGS,
        label: 'Show geofence warning banners',
        type: 'boolean',
        helperText: 'Highlights branches or geofences that still need assignment.',
      },
    ],
  },
  {
    id: 'transport',
    label: 'Transport & Jobs',
    description: 'Transport job planning and tracking UI defaults.',
    parameters: [
      {
        key: SETUP_PARAM_KEYS.TRANSPORT_JOB_MAP_ENABLED,
        label: 'Show map panels in transport jobs',
        type: 'boolean',
        helperText: 'Controls map visibility in transport job planning and status views.',
      },
      {
        key: SETUP_PARAM_KEYS.MANUAL_ORDER_STATUS_UPDATE_ENABLED,
        label: 'Allow manual order status updates',
        type: 'boolean',
        helperText:
          'When enabled, users can manually mark loaded orders as Dispatched and dispatched orders as Delivered from the transport orders table.',
      },
    ],
  },
  {
    id: 'integrations',
    label: 'Integrations',
    description: 'Third-party services such as Wialon.',
    parameters: [
      {
        key: SETUP_PARAM_KEYS.WIALON_AUTO_SYNC_ENABLED,
        label: 'Enable Wialon auto-sync prompts',
        type: 'boolean',
        helperText: 'Future setting for scheduled or guided Wialon geofence sync (UI placeholder).',
      },
    ],
  },
  {
    id: 'system',
    label: 'System',
    description: 'General application preferences.',
    parameters: [
      {
        key: SETUP_PARAM_KEYS.SYSTEM_DARK_MODE_DEFAULT,
        label: 'Prefer dark mode by default',
        type: 'boolean',
        helperText: 'Future setting for default theme preference (UI placeholder).',
      },
    ],
  },
];

export const getSetupParameterDefault = (paramKey) =>
  SETUP_PARAM_DEFAULTS[paramKey] ?? null;

export const findSetupParameterDefinition = (paramKey) => {
  for (const section of SETUP_PARAMETER_SECTIONS) {
    const match = section.parameters.find((param) => param.key === paramKey);
    if (match) return match;
  }
  return null;
};

export const getVisibleSectionParameters = (section, values = {}) =>
  (section?.parameters || []).filter(
    (parameter) => !parameter.visibleWhen || parameter.visibleWhen(values)
  );
