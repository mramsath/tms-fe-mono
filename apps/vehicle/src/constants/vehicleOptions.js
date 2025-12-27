// Vehicle Duty Options
export const dutyOptions = [
  { label: 'Light Duty', value: 'LIGHT_DUTY' },
  { label: 'Medium Duty', value: 'MEDIUM_DUTY' },
  { label: 'Heavy Duty', value: 'HEAVY_DUTY' },
];

// Vehicle Category Options
export const vehicleCategoryOptions = [
  { label: 'Pickup', value: 'pickup' },
  { label: 'Truck', value: 'truck' },
  { label: 'Van', value: 'van' },
  { label: 'Heavy Truck', value: 'heavyTruck' },
  { label: 'Dump Truck', value: 'dumpTruck' },
];

// Unit Type Options
export const unitTypeOptions = [
  { label: 'Vehicle', value: 'vehicle' },
  { label: 'Person', value: 'person' },
  { label: 'Asset', value: 'asset' },
  { label: 'Container', value: 'container' },
];

// Device Type Options
export const deviceTypeOptions = [
  { label: 'GPS Tracker', value: 'gps_tracker' },
  { label: 'OBD Device', value: 'obd_device' },
  { label: 'Fuel Sensor', value: 'fuel_sensor' },
  { label: 'Temperature Sensor', value: 'temperature_sensor' },
  { label: 'Camera', value: 'camera' },
];

// Vehicle Type Options
export const vehicleTypeOptions = [
  { label: 'Car', value: 'car' },
  { label: 'Truck', value: 'truck' },
  { label: 'Van', value: 'van' },
  { label: 'Bus', value: 'bus' },
  { label: 'Motorcycle', value: 'motorcycle' },
  { label: 'Bicycle', value: 'bicycle' },
  { label: 'Boat', value: 'boat' },
  { label: 'Plane', value: 'plane' },
];

// Brand Options
export const brandOptions = [
  { label: 'Toyota', value: 'toyota' },
  { label: 'Honda', value: 'honda' },
  { label: 'Ford', value: 'ford' },
  { label: 'Chevrolet', value: 'chevrolet' },
  { label: 'BMW', value: 'bmw' },
  { label: 'Mercedes-Benz', value: 'mercedes_benz' },
  { label: 'Audi', value: 'audi' },
  { label: 'Volkswagen', value: 'volkswagen' },
  { label: 'Nissan', value: 'nissan' },
  { label: 'Hyundai', value: 'hyundai' },
  { label: 'Kia', value: 'kia' },
  { label: 'Mazda', value: 'mazda' },
  { label: 'Subaru', value: 'subaru' },
  { label: 'Volvo', value: 'volvo' },
  { label: 'Peugeot', value: 'peugeot' },
  { label: 'Renault', value: 'renault' },
  { label: 'Fiat', value: 'fiat' },
  { label: 'Suzuki', value: 'suzuki' },
  { label: 'Mitsubishi', value: 'mitsubishi' },
  { label: 'Isuzu', value: 'isuzu' },
  { label: 'Tata', value: 'tata' },
  { label: 'Mahindra', value: 'mahindra' },
  { label: 'Ashok Leyland', value: 'ashok_leyland' },
];

// Model Options
export const modelOptions = [
  // Toyota Models
  { label: 'Corolla', value: 'corolla', brand: 'toyota' },
  { label: 'Camry', value: 'camry', brand: 'toyota' },
  { label: 'Prius', value: 'prius', brand: 'toyota' },
  { label: 'RAV4', value: 'rav4', brand: 'toyota' },
  { label: 'Highlander', value: 'highlander', brand: 'toyota' },
  { label: 'Hiace', value: 'hiace', brand: 'toyota' },
  { label: 'Land Cruiser', value: 'land_cruiser', brand: 'toyota' },

  // Honda Models
  { label: 'Civic', value: 'civic', brand: 'honda' },
  { label: 'Accord', value: 'accord', brand: 'honda' },
  { label: 'CR-V', value: 'cr_v', brand: 'honda' },
  { label: 'Pilot', value: 'pilot', brand: 'honda' },
  { label: 'Odyssey', value: 'odyssey', brand: 'honda' },

  // Ford Models
  { label: 'F-150', value: 'f_150', brand: 'ford' },
  { label: 'Transit', value: 'transit', brand: 'ford' },
  { label: 'Mustang', value: 'mustang', brand: 'ford' },
  { label: 'Explorer', value: 'explorer', brand: 'ford' },
];

// Fuel Type Options
export const fuelTypeOptions = [
  { label: 'Petrol', value: 'petrol' },
  { label: 'Diesel', value: 'diesel' },
  { label: 'Electric', value: 'electric' },
  { label: 'Hybrid', value: 'hybrid' },
  { label: 'LPG', value: 'lpg' },
  { label: 'CNG', value: 'cng' },
  { label: 'Ethanol', value: 'ethanol' },
  { label: 'Hydrogen', value: 'hydrogen' },
];

// Cargo Type Options
export const cargoTypeOptions = [
  { label: 'General Cargo', value: 'general_cargo' },
  { label: 'Refrigerated', value: 'refrigerated' },
  { label: 'Hazardous Materials', value: 'hazardous_materials' },
  { label: 'Liquid', value: 'liquid' },
  { label: 'Bulk', value: 'bulk' },
  { label: 'Container', value: 'container' },
  { label: 'Livestock', value: 'livestock' },
  { label: 'Automotive', value: 'automotive' },
  { label: 'Construction Materials', value: 'construction_materials' },
  { label: 'Food & Beverages', value: 'food_beverages' },
  { label: 'Electronics', value: 'electronics' },
  { label: 'Textiles', value: 'textiles' },
];

// Status Options for filtering
export const orderStatuses = [
  { status: 'All', displayName: 'All' },
  { status: 'LIGHT_DUTY', displayName: 'Light Duty' },
  { status: 'MEDIUM_DUTY', displayName: 'Medium Duty' },
  { status: 'HEAVY_DUTY', displayName: 'Heavy Duty' },
];

// Field configuration for Excel upload
export const fieldConfig = {
  name: { type: 'text', label: 'Name' },
  unitType: { type: 'dropdown', options: unitTypeOptions, label: 'Unit Type' },
  deviceType: { type: 'dropdown', options: deviceTypeOptions, label: 'Device Type' },
  uniqueId: { type: 'text', label: 'Unique ID' },
  phoneNumber: { type: 'text', label: 'Phone Number' },
  registrationPlate: { type: 'text', label: 'Registration Plate' },
  duty: { type: 'dropdown', options: dutyOptions, label: 'Duty' },
  chassisNumber: { type: 'text', label: 'Chassis Number' },
  serviceDate: { type: 'date', label: 'Service Date' },
  capacity: { type: 'number', label: 'Capacity' },
  averageCO2Emission: { type: 'number', label: 'Average CO2 Emission' },
  mileageCounterValue: { type: 'number', label: 'Mileage Counter Value' },
  engineHoursCounterValue: { type: 'number', label: 'Engine Hours Counter Value' },
  gprsTrafficCounter: { type: 'number', label: 'GPRS Traffic Counter' },
  vnCode: { type: 'text', label: 'VN Code' },
  vehicleType: { type: 'dropdown', options: vehicleTypeOptions, label: 'Vehicle Type' },
  brand: { type: 'dropdown', options: brandOptions, label: 'Brand' },
  model: { type: 'dropdown', options: modelOptions, label: 'Model' },
  yearOfManufactor: { type: 'number', label: 'Year of Manufacture' },
  color: { type: 'text', label: 'Color' },
  engineModel: { type: 'text', label: 'Engine Model' },
  enginePower: { type: 'text', label: 'Engine Power' },
  engineDisplacement: { type: 'text', label: 'Engine Displacement' },
  fuelType: { type: 'dropdown', options: fuelTypeOptions, label: 'Fuel Type' },
  cargoType: { type: 'dropdown', options: cargoTypeOptions, label: 'Cargo Type' },
  vehicleCategory: { type: 'dropdown', options: vehicleCategoryOptions, label: 'Vehicle Category' },
  active: { type: 'dropdown', options: [{ label: 'Active', value: 'true' }, { label: 'Inactive', value: 'false' }], label: 'Active Status' },
};

// Export all options as a single object for easy access
export const allVehicleOptions = {
  dutyOptions,
  vehicleCategoryOptions,
  unitTypeOptions,
  deviceTypeOptions,
  vehicleTypeOptions,
  brandOptions,
  modelOptions,
  fuelTypeOptions,
  cargoTypeOptions,
  orderStatuses,
  fieldConfig,
};


export const vehicleExportHeaders = [
    'name',
    'registrationPlate',
    'model',
    'brand',
    'duty',
    'vehicleCategory',
    'chassisNumber',
    'modelYear',
    'serviceDate',
    'phoneNumber',
    'color',
    'fuelType',
    'cargoType',
    'active',
  ];

export  const vehicleFieldMapping = {
    name: 'name',
    registrationPlate: 'registrationPlate',
    model: 'model',
    brand: 'brand',
    duty: 'duty',
    vehicleCategory: 'vehicleCategory',
    chassisNumber: 'chassisNumber',
    modelYear: 'modelYear',
    serviceDate: 'serviceDate',
    phoneNumber: 'phoneNumber',
    color: 'color',
    fuelType: 'fuelType',
    cargoType: 'cargoType',
    active: 'active',
  };