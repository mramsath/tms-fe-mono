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
      { header: 'branchAddressLine1', key: 'branchAddressLine1', width: 30 },
      { header: 'branchAddressLine2', key: 'branchAddressLine2', width: 20 },
      { header: 'branchCity', key: 'branchCity', width: 20 },
      { header: 'branchProvince', key: 'branchProvince', width: 20 },
      { header: 'branchCountry', key: 'branchCountry', width: 20 },
      { header: 'branchZipCode', key: 'branchZipCode', width: 15 },
      { header: 'branchLatitude', key: 'branchLatitude', width: 15 },
      { header: 'branchLongitude', key: 'branchLongitude', width: 15 },
      { header: 'branchGeofence', key: 'branchGeofence', width: 15 },
      { header: 'branchFirstName', key: 'branchFirstName', width: 20 },
      { header: 'branchLastName', key: 'branchLastName', width: 20 },
      { header: 'branchEmail', key: 'branchEmail', width: 25 },
      { header: 'branchPhone', key: 'branchPhone', width: 20 },
      { header: 'branchAltPhone', key: 'branchAltPhone', width: 20 },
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

    // Add empty rows for user input (no sample data)
    for (let i = 0; i < 5; i++) {
      uploadSheet.addRow(new Array(15).fill(''));
    }

    // Data validation for numeric fields
    const rowCount = excelConfig.maxRows;
    for (let row = 2; row <= rowCount + 1; row++) {
      // Geofence ID validation (column J) - optional but if provided must be positive
      uploadSheet.getCell(`J${row}`).dataValidation = {
        type: 'whole',
        operator: 'greaterThanOrEqual',
        formulae: [1],
        showErrorMessage: true,
        errorTitle: 'Invalid Geofence ID',
        error: 'Geofence ID must be a positive integer (leave empty if not available)',
        allowBlank: true,
      };

      // Phone number fields - set as text format to preserve formatting
      uploadSheet.getCell(`N${row}`).numFmt = '@'; // branchPhone
      uploadSheet.getCell(`O${row}`).numFmt = '@'; // branchAltPhone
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
        const dataRows = rows.slice(1).filter(row => {
          // Keep rows that have at least one non-empty cell
          return row.some(cell => {
            if (cell === null || cell === undefined) return false;
            const cellStr = String(cell).trim();
            return cellStr !== '';
          });
        }).map(row => {
          // Ensure each row has the same number of columns as headers
          const normalizedRow = new Array(headers.length).fill('');
          row.forEach((cell, index) => {
            if (index < headers.length) {
              normalizedRow[index] = cell;
            }
          });
          return normalizedRow;
        });
        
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
