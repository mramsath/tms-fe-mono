import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';
import { 
  dutyOptions, 
  vehicleCategoryOptions, 
  unitTypeOptions, 
  deviceTypeOptions, 
  vehicleTypeOptions, 
  brandOptions, 
  modelOptions, 
  fuelTypeOptions, 
  cargoTypeOptions 
} from '../constants/vehicleOptions';

// Excel configuration
export const excelConfig = {
  sheetName: 'Vehicle Upload',
  templateName: 'Vehicle_Excel_Template',
  maxRows: 100,
  requiredFields: ['name', 'registrationPlate', 'duty', 'vehicleCategory']
};

// Generate Excel template with dropdowns
export const generateVehicleExcelTemplate = async () => {
  try {
    // Check if required dependencies are available
    if (typeof ExcelJS === 'undefined') {
      throw new Error('ExcelJS is not available. Please ensure the library is properly imported.');
    }
    if (typeof saveAs === 'undefined') {
      throw new Error('FileSaver is not available. Please ensure the library is properly imported.');
    }

    const workbook = new ExcelJS.Workbook();

    // Main sheet with required columns - matching API keys exactly
    const uploadSheet = workbook.addWorksheet(excelConfig.sheetName);
    uploadSheet.columns = [
      { header: 'name', key: 'name', width: 25 },
      { header: 'registrationPlate', key: 'registrationPlate', width: 20 },
      { header: 'model', key: 'model', width: 20 },
      { header: 'brand', key: 'brand', width: 20 },
      { header: 'duty', key: 'duty', width: 20 },
      { header: 'vehicleCategory', key: 'vehicleCategory', width: 25 },
      { header: 'chassisNumber', key: 'chassisNumber', width: 25 },
      { header: 'modelYear', key: 'modelYear', width: 15 },
      { header: 'serviceDate', key: 'serviceDate', width: 15 },
      { header: 'phoneNumber', key: 'phoneNumber', width: 20 },
      { header: 'color', key: 'color', width: 15 },
      { header: 'fuelType', key: 'fuelType', width: 20 },
      { header: 'cargoType', key: 'cargoType', width: 25 },
      { header: 'active', key: 'active', width: 15 },
      { header: 'unitType', key: 'unitType', width: 20 },
      { header: 'deviceType', key: 'deviceType', width: 25 },
      { header: 'uniqueId', key: 'uniqueId', width: 20 },
      { header: 'capacity', key: 'capacity', width: 15 },
      { header: 'averageCO2Emission', key: 'averageCO2Emission', width: 25 },
      { header: 'mileageCounterValue', key: 'mileageCounterValue', width: 25 },
      { header: 'engineHoursCounterValue', key: 'engineHoursCounterValue', width: 25 },
      { header: 'gprsTrafficCounter', key: 'gprsTrafficCounter', width: 25 },
      { header: 'vnCode', key: 'vnCode', width: 20 },
      { header: 'vehicleType', key: 'vehicleType', width: 20 },
      { header: 'engineModel', key: 'engineModel', width: 25 },
      { header: 'enginePower', key: 'enginePower', width: 20 },
      { header: 'engineDisplacement', key: 'engineDisplacement', width: 25 },
    ];

    // Style header with required fields highlighted in red
    const headerRow = uploadSheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
    
    // Apply styling to each header cell
    headerRow.eachCell((cell, colNumber) => {
      const columnKey = uploadSheet.columns[colNumber - 1]?.key;
      if (excelConfig.requiredFields.includes(columnKey)) {
        // Red background for required fields
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0000' } };
      } else {
        // Blue background for optional fields
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '4472C4' } };
      }
    });

    // Hidden reference sheets for dropdowns
    const dutySheet = workbook.addWorksheet('Duty');
    dutySheet.state = 'veryHidden';
    dutySheet.addRow(['Duty']);
    dutyOptions.forEach((duty) => dutySheet.addRow([duty.value]));

    const vehicleCategorySheet = workbook.addWorksheet('VehicleCategory');
    vehicleCategorySheet.state = 'veryHidden';
    vehicleCategorySheet.addRow(['VehicleCategory']);
    vehicleCategoryOptions.forEach((vc) => vehicleCategorySheet.addRow([vc.value]));

    const unitTypeSheet = workbook.addWorksheet('UnitType');
    unitTypeSheet.state = 'veryHidden';
    unitTypeSheet.addRow(['UnitType']);
    unitTypeOptions.forEach((ut) => unitTypeSheet.addRow([ut.value]));

    const deviceTypeSheet = workbook.addWorksheet('DeviceType');
    deviceTypeSheet.state = 'veryHidden';
    deviceTypeSheet.addRow(['DeviceType']);
    deviceTypeOptions.forEach((dt) => deviceTypeSheet.addRow([dt.value]));

    const vehicleTypeSheet = workbook.addWorksheet('VehicleType');
    vehicleTypeSheet.state = 'veryHidden';
    vehicleTypeSheet.addRow(['VehicleType']);
    vehicleTypeOptions.forEach((vt) => vehicleTypeSheet.addRow([vt.value]));

    const brandSheet = workbook.addWorksheet('Brand');
    brandSheet.state = 'veryHidden';
    brandSheet.addRow(['Brand']);
    brandOptions.forEach((brand) => brandSheet.addRow([brand.value]));

    const modelSheet = workbook.addWorksheet('Model');
    modelSheet.state = 'veryHidden';
    modelSheet.addRow(['Model']);
    modelOptions.forEach((model) => modelSheet.addRow([model.value]));

    const fuelTypeSheet = workbook.addWorksheet('FuelType');
    fuelTypeSheet.state = 'veryHidden';
    fuelTypeSheet.addRow(['FuelType']);
    fuelTypeOptions.forEach((ft) => fuelTypeSheet.addRow([ft.value]));

    const cargoTypeSheet = workbook.addWorksheet('CargoType');
    cargoTypeSheet.state = 'veryHidden';
    cargoTypeSheet.addRow(['CargoType']);
    cargoTypeOptions.forEach((ct) => cargoTypeSheet.addRow([ct.value]));

    const statusSheet = workbook.addWorksheet('Status');
    statusSheet.state = 'veryHidden';
    statusSheet.addRow(['Status']);
    statusSheet.addRow(['true']);
    statusSheet.addRow(['false']);

    // Data validation for first 100 rows
    const rowCount = excelConfig.maxRows;
    const dutyValues = dutyOptions.map(d => d.value);
    const vehicleCategoryValues = vehicleCategoryOptions.map(vc => vc.value);
    const unitTypeValues = unitTypeOptions.map(ut => ut.value);
    const deviceTypeValues = deviceTypeOptions.map(dt => dt.value);
    const vehicleTypeValues = vehicleTypeOptions.map(vt => vt.value);
    const brandValues = brandOptions.map(b => b.value);
    const modelValues = modelOptions.map(m => m.value);
    const fuelTypeValues = fuelTypeOptions.map(ft => ft.value);
    const cargoTypeValues = cargoTypeOptions.map(ct => ct.value);
    const statusValues = ['true', 'false'];

    for (let row = 2; row <= rowCount + 1; row++) {
      // Duty dropdown (column E)
      uploadSheet.getCell(`E${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [`"${dutyValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Duty',
        error: 'Please select a valid duty',
      };

      // Vehicle Category dropdown (column F)
      uploadSheet.getCell(`F${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [`"${vehicleCategoryValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Vehicle Category',
        error: 'Please select a valid vehicle category',
      };

      // Brand dropdown (column D)
      uploadSheet.getCell(`D${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`"${brandValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Brand',
        error: 'Please select a valid brand',
      };

      // Model dropdown (column C)
      uploadSheet.getCell(`C${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`"${modelValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Model',
        error: 'Please select a valid model',
      };

      // Fuel Type dropdown (column L)
      uploadSheet.getCell(`L${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`"${fuelTypeValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Fuel Type',
        error: 'Please select a valid fuel type',
      };

      // Cargo Type dropdown (column M)
      uploadSheet.getCell(`M${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`"${cargoTypeValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Cargo Type',
        error: 'Please select a valid cargo type',
      };

      // Active dropdown (column N)
      uploadSheet.getCell(`N${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [`"${statusValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Status',
        error: 'Please select a valid status',
      };

      // Unit Type dropdown (column O)
      uploadSheet.getCell(`O${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`"${unitTypeValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Unit Type',
        error: 'Please select a valid unit type',
      };

      // Device Type dropdown (column P)
      uploadSheet.getCell(`P${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`"${deviceTypeValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Device Type',
        error: 'Please select a valid device type',
      };

      // Vehicle Type dropdown (column V)
      uploadSheet.getCell(`V${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`"${vehicleTypeValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Vehicle Type',
        error: 'Please select a valid vehicle type',
      };

      // Date fields - set as text format for flexible date input
      uploadSheet.getCell(`H${row}`).numFmt = '@'; // modelYear
      uploadSheet.getCell(`I${row}`).numFmt = '@'; // serviceDate
      
      // Phone number fields - set as text format to preserve leading zeros and formatting
      uploadSheet.getCell(`J${row}`).numFmt = '@'; // phoneNumber
      
      // Number fields
      uploadSheet.getCell(`H${row}`).numFmt = '0'; // modelYear
      uploadSheet.getCell(`R${row}`).numFmt = '0.00'; // capacity
      uploadSheet.getCell(`S${row}`).numFmt = '0.00'; // averageCO2Emission
      uploadSheet.getCell(`T${row}`).numFmt = '0.00'; // mileageCounterValue
      uploadSheet.getCell(`U${row}`).numFmt = '0.00'; // engineHoursCounterValue
      uploadSheet.getCell(`V${row}`).numFmt = '0.00'; // gprsTrafficCounter
    }

    // Borders for readability
    uploadSheet.eachRow((row) => {
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        };
      });
    });

    // Download
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), `${excelConfig.templateName}_${new Date().toISOString().split('T')[0]}.xlsx`);
    
    return true;
  } catch (error) {
    console.error('Error generating Excel file:', error);
    throw new Error('Failed to generate Excel template');
  }
};

// Process uploaded Excel file
export const processExcelFile = (file) => {
  return new Promise((resolve, reject) => {
    // Validate file input
    if (!file) {
      reject(new Error('No file provided'));
      return;
    }

    // Check file type
    const validExtensions = ['.xlsx', '.xls', '.csv'];
    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
    if (!validExtensions.includes(fileExtension)) {
      reject(new Error(`Invalid file type. Supported formats: ${validExtensions.join(', ')}`));
      return;
    }

    // Check file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      reject(new Error('File size too large. Maximum size is 10MB.'));
      return;
    }

    const reader = new FileReader();
    
    reader.onload = async (e) => {
      try {
        let rows;
        if (file.name.endsWith('.csv')) {
          const text = e.target.result;
          rows = text.split('\n').map((row) => row.split(','));
        } else {
          const workbook = XLSX.read(e.target.result, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        }

        // Validate that we have data
        if (!rows || rows.length === 0) {
          reject(new Error('File appears to be empty or corrupted'));
          return;
        }

        if (rows.length < 2) {
          reject(new Error('File must contain at least a header row and one data row'));
          return;
        }

        const headers = rows[0].map((h) => h.trim());
        const dataRows = rows.slice(1).filter(row => row.some(cell => cell !== null && cell !== undefined && cell !== ''));
        
        resolve({ headers, dataRows });
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    if (file.name.endsWith('.csv')) {
      reader.readAsText(file);
    } else {
      reader.readAsArrayBuffer(file);
    }
  });
};
