import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';
import {
  drivingLicenseTypes,
  genderList,
  statusList,
  eligibleVehicles,
  healthConditions,
  bloodGroups,
  excelConfig,
} from '../constants/driverOptions';

// Generate Excel template with dropdowns
export const generateDriverExcelTemplate = async () => {
  try {
    const workbook = new ExcelJS.Workbook();

    // Main sheet with required columns - matching API keys exactly
    const uploadSheet = workbook.addWorksheet(excelConfig.sheetName);
    uploadSheet.columns = [
      { header: 'firstName', key: 'firstName', width: 20 },
      { header: 'lastName', key: 'lastName', width: 20 },
      { header: 'dateOfBirth', key: 'dateOfBirth', width: 15 },
      { header: 'nationalId', key: 'nationalId', width: 20 },
      { header: 'gender', key: 'gender', width: 15 },
      { header: 'bloodGroup', key: 'bloodGroup', width: 15 },
      { header: 'licenseNumber', key: 'licenseNumber', width: 20 },
      { header: 'licenseValidity', key: 'licenseValidity', width: 15 },
      { header: 'licenseType', key: 'licenseType', width: 25 },
      { header: 'primaryPhoneNumber', key: 'primaryPhoneNumber', width: 20 },
      {
        header: 'secondaryPhoneNumber',
        key: 'secondaryPhoneNumber',
        width: 20,
      },
      { header: 'email', key: 'email', width: 25 },
      { header: 'address', key: 'address', width: 30 },
      { header: 'vehicleCategories', key: 'vehicleCategories', width: 30 },
      { header: 'hireDate', key: 'hireDate', width: 15 },
      { header: 'healthCondition', key: 'healthCondition', width: 20 },
      { header: 'active', key: 'active', width: 15 },
    ];

    // Style header with required fields highlighted in red
    const headerRow = uploadSheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };

    // Apply styling to each header cell
    headerRow.eachCell((cell, colNumber) => {
      const columnKey = uploadSheet.columns[colNumber - 1]?.key;
      if (excelConfig.requiredFields.includes(columnKey)) {
        // Red background for required fields
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FF0000' },
        };
      } else {
        // Blue background for optional fields
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: '4472C4' },
        };
      }
    });

    // Hidden reference sheets for dropdowns
    const genderSheet = workbook.addWorksheet('Gender');
    genderSheet.state = 'veryHidden';
    genderSheet.addRow(['Gender']);
    genderList.forEach((gender) => genderSheet.addRow([gender.value]));

    const bloodGroupSheet = workbook.addWorksheet('BloodGroups');
    bloodGroupSheet.state = 'veryHidden';
    bloodGroupSheet.addRow(['BloodGroup']);
    bloodGroups.forEach((bg) => bloodGroupSheet.addRow([bg.value]));

    const licenseTypeSheet = workbook.addWorksheet('LicenseTypes');
    licenseTypeSheet.state = 'veryHidden';
    licenseTypeSheet.addRow(['LicenseType']);
    drivingLicenseTypes.forEach((lt) => licenseTypeSheet.addRow([lt.value]));

    const vehicleCategorySheet = workbook.addWorksheet('VehicleCategories');
    vehicleCategorySheet.state = 'veryHidden';
    vehicleCategorySheet.addRow(['VehicleCategory']);
    eligibleVehicles.forEach((vc) => vehicleCategorySheet.addRow([vc.value]));

    const statusSheet = workbook.addWorksheet('Status');
    statusSheet.state = 'veryHidden';
    statusSheet.addRow(['Status']);
    statusList.forEach((s) => statusSheet.addRow([String(s.value)]));

    const healthConditionSheet = workbook.addWorksheet('HealthConditions');
    healthConditionSheet.state = 'veryHidden';
    healthConditionSheet.addRow(['HealthCondition']);
    healthConditions.forEach((hc) => healthConditionSheet.addRow([hc.value]));

    // Data validation for first 100 rows
    const rowCount = excelConfig.maxRows;
    const genderValues = genderList.map((g) => g.value);
    const bloodGroupValues = bloodGroups.map((bg) => bg.value);
    const licenseTypeValues = drivingLicenseTypes.map((lt) => lt.value);
    const vehicleCategoryValues = eligibleVehicles.map((vc) => vc.value);
    const statusValues = statusList.map((s) => String(s.value));
    const healthConditionValues = healthConditions.map((hc) => hc.value);

    for (let row = 2; row <= rowCount + 1; row++) {
      // Gender dropdown (column E)
      uploadSheet.getCell(`E${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`"${genderValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Gender',
        error: 'Please select a valid gender',
      };

      // Blood Group dropdown (column F)
      uploadSheet.getCell(`F${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`"${bloodGroupValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Blood Group',
        error: 'Please select a valid blood group',
      };

      // License Type dropdown (column I)
      uploadSheet.getCell(`I${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [`"${licenseTypeValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid License Type',
        error: 'Please select a valid license type',
      };

      // Vehicle Categories dropdown (column N)
      uploadSheet.getCell(`N${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [`"${vehicleCategoryValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Vehicle Category',
        error: 'Please select a valid vehicle category',
      };

      // Active dropdown (column Q)
      uploadSheet.getCell(`Q${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [`"${statusValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Status',
        error: 'Please select a valid status',
      };

      // Health Condition dropdown (column P)
      uploadSheet.getCell(`P${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [`"${healthConditionValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Health Condition',
        error: 'Please select a valid health condition',
      };

      // Date fields - set as text format for flexible date input
      uploadSheet.getCell(`C${row}`).numFmt = '@'; // dateOfBirth
      uploadSheet.getCell(`H${row}`).numFmt = '@'; // licenseValidity
      uploadSheet.getCell(`O${row}`).numFmt = '@'; // hireDate

      // Phone number fields - set as text format to preserve leading zeros and formatting
      uploadSheet.getCell(`J${row}`).numFmt = '@'; // primaryPhoneNumber
      uploadSheet.getCell(`K${row}`).numFmt = '@'; // secondaryPhoneNumber
    }

    // No borders

    // Download
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer]),
      `${excelConfig.templateName}_${
        new Date().toISOString().split('T')[0]
      }.xlsx`
    );

    return true;
  } catch (error) {
    console.error('Error generating Excel file:', error);
    throw new Error('Failed to generate Excel template');
  }
};

// Helper to format dates to YYYY-MM-DD (used for exports)
export const formatDateForExport = (dateValue) => {
  if (!dateValue) return '';
  try {
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  } catch (error) {
    console.error('Error formatting date:', error);
    return '';
  }
};

// Export drivers into a filled upload template (downloads the file)
export const exportDriversIntoTemplate = async (data) => {
  try {
    const workbook = new ExcelJS.Workbook();

    // Main sheet matching upload template
    const uploadSheet = workbook.addWorksheet(
      excelConfig.sheetName || 'Driver Upload'
    );
    uploadSheet.columns = [
      { header: 'id', key: 'id', width: 15 },
      { header: 'firstName', key: 'firstName', width: 20 },
      { header: 'lastName', key: 'lastName', width: 20 },
      { header: 'dateOfBirth', key: 'dateOfBirth', width: 15 },
      { header: 'nationalId', key: 'nationalId', width: 20 },
      { header: 'gender', key: 'gender', width: 15 },
      { header: 'bloodGroup', key: 'bloodGroup', width: 15 },
      { header: 'licenseNumber', key: 'licenseNumber', width: 20 },
      { header: 'licenseValidity', key: 'licenseValidity', width: 15 },
      { header: 'licenseType', key: 'licenseType', width: 25 },
      { header: 'primaryPhoneNumber', key: 'primaryPhoneNumber', width: 20 },
      {
        header: 'secondaryPhoneNumber',
        key: 'secondaryPhoneNumber',
        width: 20,
      },
      { header: 'email', key: 'email', width: 25 },
      { header: 'address', key: 'address', width: 30 },
      { header: 'vehicleCategories', key: 'vehicleCategories', width: 30 },
      { header: 'hireDate', key: 'hireDate', width: 15 },
      { header: 'healthCondition', key: 'healthCondition', width: 20 },
      { header: 'active', key: 'active', width: 15 },
    ];

    // Header styling (required fields red, others blue)
    const headerRow = uploadSheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
    headerRow.eachCell((cell, colNumber) => {
      const columnKey = uploadSheet.columns[colNumber - 1]?.key;
      if ((excelConfig.requiredFields || []).includes(columnKey)) {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FF0000' },
        };
      } else {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: '4472C4' },
        };
      }
    });

    // Hidden sheets for dropdowns
    const addHiddenList = (title, values) => {
      const ws = workbook.addWorksheet(title);
      ws.state = 'veryHidden';
      ws.addRow([title]);
      values.forEach((v) =>
        ws.addRow([String(typeof v === 'string' ? v : v?.value)])
      );
    };

    addHiddenList(
      'Gender',
      (genderList || []).map((g) => g.value)
    );
    addHiddenList(
      'BloodGroups',
      (bloodGroups || []).map((bg) => bg.value)
    );
    addHiddenList(
      'LicenseTypes',
      (drivingLicenseTypes || []).map((lt) => lt.value)
    );
    addHiddenList(
      'VehicleCategories',
      (eligibleVehicles || []).map((vc) => vc.value)
    );
    addHiddenList(
      'Status',
      (statusList || []).map((s) => String(s.value))
    );
    addHiddenList(
      'HealthConditions',
      (healthConditions || []).map((hc) => hc.value)
    );

    // Add data rows
    (data || []).forEach((d) => {
      uploadSheet.addRow({
        id: d.id || '',
        firstName: d.firstName || '',
        lastName: d.lastName || '',
        dateOfBirth: formatDateForExport(d.dateOfBirth),
        nationalId: d.nationalId || '',
        gender: d.gender || '',
        bloodGroup: d.bloodGroup || '',
        licenseNumber: d.licenseNumber || '',
        licenseValidity: formatDateForExport(d.licenseValidity),
        licenseType: d.licenseType || '',
        primaryPhoneNumber: d.primaryPhoneNumber || '',
        secondaryPhoneNumber: d.secondaryPhoneNumber || '',
        email: d.email || '',
        address: d.address || '',
        vehicleCategories: Array.isArray(d.vehicleCategories)
          ? d.vehicleCategories.join(',')
          : d.vehicleCategories || '',
        hireDate: formatDateForExport(d.hireDate),
        healthCondition: d.healthCondition || '',
        active:
          typeof d.active === 'boolean'
            ? d.active
              ? 'true'
              : 'false'
            : d.active || '',
      });
    });

    // Apply validations to an extended range
    const lastRow = uploadSheet.lastRow?.number || 1;
    const validationBuffer = 50;
    const applyUntil = Math.max(lastRow + validationBuffer, 2);

    const genderValues = (genderList || []).map((g) => g.value);
    const bloodGroupValues = (bloodGroups || []).map((bg) => bg.value);
    const licenseTypeValues = (drivingLicenseTypes || []).map((lt) => lt.value);
    const vehicleCategoryValues = (eligibleVehicles || []).map(
      (vc) => vc.value
    );
    const statusValues = (statusList || []).map((s) => String(s.value));
    const healthConditionValues = (healthConditions || []).map(
      (hc) => hc.value
    );

    for (let row = 2; row <= applyUntil; row++) {
      uploadSheet.getCell(`F${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`"${genderValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Gender',
        error: 'Please select a valid gender',
      };
      uploadSheet.getCell(`G${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`"${bloodGroupValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Blood Group',
        error: 'Please select a valid blood group',
      };
      uploadSheet.getCell(`J${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [`"${licenseTypeValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid License Type',
        error: 'Please select a valid license type',
      };
      uploadSheet.getCell(`O${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [`"${vehicleCategoryValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Vehicle Category',
        error: 'Please select a valid vehicle category',
      };
      uploadSheet.getCell(`Q${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [`"${healthConditionValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Health Condition',
        error: 'Please select a valid health condition',
      };
      uploadSheet.getCell(`R${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [`"${statusValues.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Status',
        error: 'Please select a valid status',
      };

      // Formats
      uploadSheet.getCell(`D${row}`).numFmt = '@';
      uploadSheet.getCell(`I${row}`).numFmt = '@';
      uploadSheet.getCell(`P${row}`).numFmt = '@';
      uploadSheet.getCell(`K${row}`).numFmt = '@';
      uploadSheet.getCell(`L${row}`).numFmt = '@';
    }

    // Download
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer]),
      `${excelConfig.templateName || 'Driver_Upload_Template'}_${
        new Date().toISOString().split('T')[0]
      }.xlsx`
    );
    return true;
  } catch (error) {
    console.error('Error exporting drivers into template:', error);
    throw error;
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
        const dataRows = rows
          .slice(1)
          .filter((row) =>
            row.some(
              (cell) => cell !== null && cell !== undefined && cell !== ''
            )
          );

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
