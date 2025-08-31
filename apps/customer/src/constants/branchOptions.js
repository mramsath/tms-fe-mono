// Branch Excel template configuration
export const excelConfig = {
  requiredFields: ['branchName', 'street', 'city', 'state', 'country', 'geofenceId', 'firstName', 'lastName', 'email', 'phoneNumber'],
  sheetName: 'BranchUpload',
  templateName: 'Branch_Upload_Template',
  maxRows: 100,
};

// Field configuration for validation and UI
export const fieldConfig = {
  'branchName': { type: 'text', label: 'Branch Name', required: true },
  'street': { type: 'text', label: 'Street Address', required: true },
  'area': { type: 'text', label: 'Area/District', required: false },
  'city': { type: 'text', label: 'City', required: true },
  'state': { type: 'text', label: 'State/Province', required: true },
  'country': { type: 'text', label: 'Country', required: true },
  'postalCode': { type: 'text', label: 'Postal Code', required: false },
  'geofenceId': { type: 'number', label: 'Geofence ID', required: true },
  'firstName': { type: 'text', label: 'Contact First Name', required: true },
  'lastName': { type: 'text', label: 'Contact Last Name', required: true },
  'email': { type: 'email', label: 'Contact Email', required: true },
  'phoneNumber': { type: 'phone', label: 'Primary Phone', required: true },
  'altPhoneNumber': { type: 'phone', label: 'Alternative Phone', required: false },
};

// Status indicators for filtering
export const dummyStatuses = [
  { status: 'All', count: 10 },
  { status: 'Active', count: 5 },
  { status: 'Inactive', count: 3 },
  { status: 'Pending', count: 2 },
];
