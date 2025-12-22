// Driver options for dropdowns and validation
export const drivingLicenseTypes = [
  { label: "Learner's Permit", value: 'learners_permit' },
  { label: 'Motorcycle License', value: 'motorcycle' },
  { label: 'Light Motor Vehicle (LMV)', value: 'lmv' },
  { label: 'Heavy Motor Vehicle (HMV)', value: 'hmv' },
  { label: "Commercial Driver's License (CDL)", value: 'cdl' },
  { label: 'Passenger Vehicle License', value: 'passenger_vehicle' },
  { label: 'Tractor License', value: 'tractor' },
  { label: 'Bus Driver License', value: 'bus' },
  { label: 'Taxi Driver License', value: 'taxi' },
  { label: 'International Driving Permit (IDP)', value: 'idp' },
];

export const genderList = [
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
];

export const statusList = [
  { label: 'Active', value: true },
  { label: 'Inactive', value: false },
];

export const eligibleVehicles = [
  { label: 'Sedan', value: 'sedan' },
  { label: 'SUV', value: 'suv' },
  { label: 'Hatchback', value: 'hatchback' },
  { label: 'Convertible', value: 'convertible' },
  { label: 'Coupe', value: 'coupe' },
  { label: 'Minivan', value: 'minivan' },
  { label: 'Pickup Truck', value: 'pickup_truck' },
  { label: 'Electric', value: 'electric' },
  { label: 'Hybrid', value: 'hybrid' },
  { label: 'Motorcycle', value: 'motorcycle' },
  { label: 'Van', value: 'van' },
  { label: 'Wagon', value: 'wagon' },
];

export const healthConditions = [
  { label: 'Healthy', value: 'healthy' },
  { label: 'Unhealthy', value: 'unhealthy' },
];

export const bloodGroups = [
  { label: 'A+', value: 'A+' },
  { label: 'A-', value: 'A-' },
  { label: 'B+', value: 'B+' },
  { label: 'B-', value: 'B-' },
  { label: 'AB+', value: 'AB+' },
  { label: 'AB-', value: 'AB-' },
  { label: 'O+', value: 'O+' },
  { label: 'O-', value: 'O-' },
];

// Field configuration mapping for Excel uploads and forms
export const fieldConfig = {
  firstName: { type: 'text', label: 'First Name', required: true },
  lastName: { type: 'text', label: 'Last Name', required: true },
  dateOfBirth: { type: 'date', label: 'Date of Birth', required: true },
  nationalId: { type: 'text', label: 'National ID', required: true },
  gender: {
    type: 'dropdown',
    options: genderList,
    label: 'Gender',
    required: true,
  },
  bloodGroup: {
    type: 'dropdown',
    options: bloodGroups,
    label: 'Blood Group',
    required: false,
  },
  licenseNumber: { type: 'text', label: 'License Number', required: true },
  licenseValidity: { type: 'date', label: 'License Validity', required: true },
  licenseType: {
    type: 'dropdown',
    options: drivingLicenseTypes,
    label: 'License Type',
    required: true,
  },
  primaryPhoneNumber: { type: 'text', label: 'Primary Phone', required: true },
  secondaryPhoneNumber: {
    type: 'text',
    label: 'Secondary Phone',
    required: true,
  },
  email: { type: 'text', label: 'Email', required: true },
  address: { type: 'text', label: 'Address', required: true },
  vehicleCategories: {
    type: 'dropdown',
    options: eligibleVehicles,
    label: 'Vehicle Categories',
    required: true,
  },
  hireDate: { type: 'date', label: 'Hire Date', required: true },
  healthCondition: {
    type: 'dropdown',
    options: healthConditions,
    label: 'Health Condition',
    required: true,
  },
  active: {
    type: 'dropdown',
    options: statusList,
    label: 'Status',
    required: true,
  },
};

// Excel template configuration
export const excelConfig = {
  requiredFields: [
    'firstName',
    'lastName',
    'dateOfBirth',
    'nationalId',
    'gender',
    'bloodGroup',
    'licenseNumber',
    'licenseValidity',
    'licenseType',
    'primaryPhoneNumber',
    'secondaryPhoneNumber',
    'email',
    'address',
    'vehicleCategories',
    'hireDate',
    'healthCondition',
    'active',
  ],
  sheetName: 'DriverUpload',
  templateName: 'Driver_Upload_Template',
  maxRows: 100,
};

// Status indicators for filtering
export const dummyStatuses = [
  { status: 'All', count: 10 },
  { status: 'Light Duty', count: 5 },
  { status: 'Medium Duty', count: 3 },
  { status: 'Heavy Duty', count: 2 },
];

export const driverFormTabs = [
  'driverInformation',
  'contactInformation',
  'licenceInformation',
  'employmentInformation',
];

export const driverFormStepFields = [
  [
    'firstName',
    'lastName',
    'dateOfBirth',
    'gender',
    'bloodGroup',
    'nationalId',
    'profileImage',
  ],
  ['primaryPhoneNumber', 'email', 'secondaryPhoneNumber', 'address'],
  ['licenseNumber', 'licenseValidity', 'licenseType'],
  ['vehicleCategories', 'hireDate', 'healthCondition', 'active'],
];

// Driver export configuration
export const driverExportHeaders = [
  'firstName',
  'lastName',
  'dateOfBirth',
  'nationalId',
  'gender',
  'bloodGroup',
  'licenseNumber',
  'licenseValidity',
  'licenseType',
  'primaryPhoneNumber',
  'secondaryPhoneNumber',
  'email',
  'address',
  'vehicleCategories',
  'hireDate',
  'healthCondition',
  'active',
];
