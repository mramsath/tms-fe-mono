import logo from './logo.png';
import caravanLogo from './caravan-logo.png';

import en_translation from './locales/en/translation.json';
import en_customer from './locales/en/customer.json';
import en_entity from './locales/en/entity.json';
import en_driver from './locales/en/driver.json';
import en_vehicle from './locales/en/vehicle.json';
import en_transportOrder from './locales/en/transportOrder.json';
import en_common from './locales/en/common.json';

import si_translation from './locales/si/translation.json';
import si_customer from './locales/si/customer.json';
import si_entity from './locales/si/entity.json';
import si_driver from './locales/si/driver.json';
import si_vehicle from './locales/si/vehicle.json';
import si_transportOrder from './locales/si/transportOrder.json';
import si_common from './locales/si/common.json';

import ta_translation from './locales/ta/translation.json';
import ta_customer from './locales/ta/customer.json';
import ta_entity from './locales/ta/entity.json';
import ta_driver from './locales/ta/driver.json';
import ta_vehicle from './locales/ta/vehicle.json';
import ta_transportOrder from './locales/ta/transportOrder.json';
import ta_common from './locales/ta/common.json';

export * from './lib/shared';

// packages/shared/index.js
export { default as Button } from './Button.jsx';
// export { default as Card } from './Card.jsx';

export { default as useAuth } from './hooks/useAuth.jsx';
export { default as adminApiClient } from './services/adminApiClient.js';
export { default as authApiClient } from './services/authApiClient.js';
export { default as coreApiClient } from './services/coreApiClient.js';
export * from './services/tokenRefreshService.js';
export * from './utils/paginationUtils.js';
export * from './utils/authUtils.js';
export * from './utils/sessionTimeoutTest.js';
export { default as LogoutButton } from './components/Generic/LogoutButton.jsx';
export { default as LandingPage } from './components/Generic/LandingPage.jsx';

export { default as ThreeDotMenu } from './components/Generic/ThreeDotMenu.jsx';
export { default as GenericHeader } from './components/Generic/GenericHeader.jsx';

export { default as InputDateField } from './components/Generic/InputDateField.jsx';

export { default as InputField } from './components/Generic/InputFields/InputField.jsx';

export { default as InputTextField } from './components/Generic/InputTextField.jsx';
export { default as InputTextLabel } from './components/Generic/InputTextLabel.jsx';
export { default as InputSelectField } from './components/Generic/InputSelectField.jsx';
export { default as SelectDropdown } from './components/Generic/SelectDropdown.jsx';
export { default as GoogleMapComponent } from './components/Generic/GoogleMap/GoogleMapComponent.jsx';
export { default as SnackbarComponent } from './components/Generic/Snackbars/SnackbarComponent.jsx';
export { default as ConfirmationDialog } from './components/Generic/ConfirmationDialog.jsx';
export { default as StatusDropdown } from './components/Generic/StatusDropdown.jsx';
export { default as StatusIndicators } from './components/Generic/StatusIndicators.jsx';
export { default as OpenFormButton } from './components/Generic/OpenFormButton.jsx';
export { default as SplitButton } from './components/Generic/SplitButton.jsx';
export { default as ExcelUpload } from './components/Generic/ExcelUpload.jsx';
export { default as ModalView } from './components/Generic/ModalView.jsx';
export { default as AutocompleteField } from './components/Generic/InputFields/AutocompleteField.jsx';
export { default as AutocompleteMultiple } from './components/Generic/InputFields/AutocompleteMultiple.jsx';
export { default as CountryPhoneInput } from './components/Generic/CountryPhoneInput.jsx';

export { default as PaginationComponent } from './components/Generic/Pagination.jsx';
export { default as GenericSearch } from './components/Generic/GenericSearch.jsx';
export { default as ContentLoader } from './components/Generic/ContentLoader.jsx';
export { default as LoadingSpinner } from './components/Generic/LoadingSpinner.jsx';
export { default as LoadingButton } from './components/Generic/LoadingButton.jsx';
export { default as LoadingOverlay } from './components/Generic/LoadingOverlay.jsx';
export { default as PageLoader } from './components/Generic/PageLoader.jsx';
export { default as LoadingDemo } from './components/Generic/LoadingDemo.jsx';

export { default as DateInputField } from './components/Generic/InputFields/DateInputField.jsx';
export { default as ActionButtons } from './components/Generic/ActionButtons.jsx';

export { default as UnitInput } from './components/Generic/InputFields/UnitInput.jsx';

export { default as CustomTabs } from './components/Generic/CustomTabs.jsx';

export { default as SnackbarComponentMUI } from './components/Generic/Snackbars/SnackbarComponentMUI.jsx';

export { default as SyncWialonButton } from './components/Generic/SyncWialonButton.jsx';
export { default as BulkSelectionBar } from './components/Generic/BulkSelectionBar.jsx';

// export { default as ImageField } from './components/Generic/ImageField.jsx';

export * from './services/locationService.js';

// export * from './services/AuthService.js';

export * from './utils/googleMapsLoader.js';

export * from './utils/exportUtils.js';

export {
  logo,
  caravanLogo,
  en_translation,
  en_customer,
  en_entity,
  en_driver,
  si_translation,
  si_customer,
  si_entity,
  si_driver,
  ta_translation,
  ta_customer,
  ta_entity,
  ta_driver,
  en_vehicle,
  si_vehicle,
  ta_vehicle,
  en_transportOrder,
  si_transportOrder,
  ta_transportOrder,
  en_common,
  si_common,
  ta_common,
};

export { default as GoogleMapGeofenceDrawer } from './components/Generic/GoogleMap/GoogleMapGeofenceDrawer.jsx';
export { default as OpenStreetMapGeofenceDrawer } from './components/Generic/OpenStreetMap/OpenStreetMapGeofenceDrawer.jsx';
export { default as OpenStreetMapWithGeofence } from './components/Generic/OpenStreetMap/OpenStreetMapWithGeofence.jsx';

export {
  SETUP_PARAM_KEYS,
  SETUP_PARAM_DEFAULTS,
  SETUP_PARAMETER_SECTIONS,
  MAP_PROVIDER_OPTIONS,
  getSetupParameterDefault,
  findSetupParameterDefinition,
  getVisibleSectionParameters,
} from './constants/setupParameterDefinitions.js';

export {
  getTenantSetupParams,
  getSetupParameterValue,
  setSetupParameterValue,
  setSetupParameterValues,
  resetSetupParameterValues,
  getActiveTenantId,
  readSetupParameter,
  loadTenantSetupParameters,
  ensureTenantSetupParametersLoaded,
  isTenantSetupParametersLoaded,
  SETUP_PARAMS_CHANGED_EVENT,
} from './utils/setupParameterStore.js';

export {
  fetchTenantSetupParameters,
  fetchTenantSetupParameter,
  saveTenantSetupParameters,
  patchTenantSetupParameter,
  resetTenantSetupParameters,
  fetchTenantSetupParameterAuditHistory,
} from './services/TenantSetupParameterService.js';

export { default as useSetupParameter } from './hooks/useSetupParameter.js';

export { default as useGoogleMapsEnabled } from './hooks/useGoogleMapsEnabled.js';

export { searchNominatimLocations } from './utils/nominatimSearch.js';
export { default as ProtectedRoute } from './components/ProtectedRoute';
export * from './constants/tenantConfig';
export { ThemeProviderWrapper, useTheme } from './contexts/ThemeContext.jsx';

export * from './utils/payloadUtils.js';

export * from './services/UserService.js';
export * from './utils/driverUserAccount.js';
export * from './utils/navigationFilters.js';
export * from './services/BusinessTypeServices.js';
export * from './services/TenentService.js';
export * from './services/BranchService.js';
export * from './utils/tenantTheme.js';
export {
  getTenantColors,
  getTenantBackgroundColor,
  getTenantCardBackgroundColor,
  getTenantPrimaryColor,
  getTenantLogo,
} from './utils/tenantTheme.js';
