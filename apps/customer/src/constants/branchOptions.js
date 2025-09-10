// Branch Excel template configuration
export const excelConfig = {
  requiredFields: ['branchName'],
  sheetName: 'BranchUpload',
  templateName: 'Branch_Upload_Template',
  maxRows: 100,
};

// Field configuration for validation and UI
export const fieldConfig = {
  'branchId': { type: 'number', label: 'Branch ID', required: false },
  'branchName': { type: 'text', label: 'Branch Name', required: true },
  'branchAddressLine1': { type: 'text', label: 'Street Address', required: false },
  'branchAddressLine2': { type: 'text', label: 'Area/District', required: false },
  'branchCity': { type: 'text', label: 'City', required: false },
  'branchProvince': { type: 'text', label: 'State/Province', required: false },
  'branchCountry': { type: 'text', label: 'Country', required: false },
  'branchZipCode': { type: 'text', label: 'Postal Code', required: false },
  'branchGeofence': { type: 'number', label: 'Geofence ID', required: false },
  'branchFirstName': { type: 'text', label: 'Contact First Name', required: false },
  'branchLastName': { type: 'text', label: 'Contact Last Name', required: false },
  'branchEmail': { type: 'email', label: 'Contact Email', required: false },
  'branchPhone': { type: 'phone', label: 'Primary Phone', required: false },
  'branchAltPhone': { type: 'phone', label: 'Alternative Phone', required: false },
};

// Status indicators for filtering
export const dummyStatuses = [
  { status: 'All', count: 10 },
  { status: 'Active', count: 5 },
  { status: 'Inactive', count: 3 },
  { status: 'Pending', count: 2 },
];
