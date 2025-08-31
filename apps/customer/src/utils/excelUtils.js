import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';
import { excelConfig } from '../constants/branchOptions';

// Generate Excel template with dropdowns
export const generateBranchExcelTemplate = async () => {
  try {
    const workbook = new ExcelJS.Workbook();

    // Main sheet with required columns
    const uploadSheet = workbook.addWorksheet(excelConfig.sheetName);
    uploadSheet.columns = [
      { header: 'branchName', key: 'branchName', width: 25 },
      { header: 'street', key: 'street', width: 30 },
      { header: 'area', key: 'area', width: 20 },
      { header: 'city', key: 'city', width: 20 },
      { header: 'state', key: 'state', width: 20 },
      { header: 'country', key: 'country', width: 20 },
      { header: 'postalCode', key: 'postalCode', width: 15 },
      { header: 'geofenceId', key: 'geofenceId', width: 15 },
      { header: 'firstName', key: 'firstName', width: 20 },
      { header: 'lastName', key: 'lastName', width: 20 },
      { header: 'email', key: 'email', width: 25 },
      { header: 'phoneNumber', key: 'phoneNumber', width: 20 },
      { header: 'altPhoneNumber', key: 'altPhoneNumber', width: 20 },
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

    // Add sample data row
    uploadSheet.addRow([
      'Main Branch',           // branchName
      '123 Main Street',       // street
      'Downtown',              // area
      'Colombo',               // city
      'Western Province',      // state
      'Sri Lanka',             // country
      '10100',                 // postalCode
      '183',                   // geofenceId
      'John',                  // firstName
      'Doe',                   // lastName
      'john.doe@example.com',  // email
      '+94771234567',          // phoneNumber
      '+94112345678',          // altPhoneNumber
    ]);

    // Add another sample row
    uploadSheet.addRow([
      'Secondary Branch',      // branchName
      '456 Second Street',     // street
      'Uptown',                // area
      'Kandy',                 // city
      'Central Province',      // state
      'Sri Lanka',             // country
      '20000',                 // postalCode
      '184',                   // geofenceId
      'Jane',                  // firstName
      'Smith',                 // lastName
      'jane.smith@example.com', // email
      '+94771234568',          // phoneNumber
      '+94112345679',          // altPhoneNumber
    ]);

    // Data validation for numeric fields
    const rowCount = excelConfig.maxRows;
    for (let row = 2; row <= rowCount + 1; row++) {
      // Geofence ID validation (column H)
      uploadSheet.getCell(`H${row}`).dataValidation = {
        type: 'whole',
        operator: 'greaterThan',
        formulae: [0],
        showErrorMessage: true,
        errorTitle: 'Invalid Geofence ID',
        error: 'Geofence ID must be a positive integer',
      };

      // Phone number fields - set as text format to preserve formatting
      uploadSheet.getCell(`L${row}`).numFmt = '@'; // phoneNumber
      uploadSheet.getCell(`M${row}`).numFmt = '@'; // altPhoneNumber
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
