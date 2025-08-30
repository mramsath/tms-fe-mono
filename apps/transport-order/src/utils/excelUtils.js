import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';
import { 
  EXCEL_TEMPLATE_CONFIG, 
  DEFAULT_PACKAGE_TYPES,
  VALIDATION_MESSAGES 
} from '../constants/transportOrderConstants';
import { 
  extractPackageTypesFromPackageData,
  extractBranchesFromCustomers 
} from './transportOrderUtils';

// Generate Excel template
export const generateExcelTemplate = async (masterData, branchData, packageData) => {
  try {
    const workbook = new ExcelJS.Workbook();

    // Main sheet with required columns only
    const uploadSheet = workbook.addWorksheet('OrderUpload');
    uploadSheet.columns = [
      { header: 'branchName', key: 'branchName', width: 25 },
      { header: 'categoryName', key: 'categoryName', width: 20 },
      { header: 'productName', key: 'productName', width: 25 },
      { header: 'uomName', key: 'uomName', width: 22 },
      { header: 'packageType', key: 'packageType', width: 20 },
      { header: 'packageQty', key: 'packageQty', width: 15 },
      { header: 'totalItemQty', key: 'totalItemQty', width: 15 },
      { header: 'deliveryDateFrom', key: 'deliveryDateFrom', width: 20 },
      { header: 'deliveryDateTo', key: 'deliveryDateTo', width: 20 }
    ];

    // Style header with required fields highlighted in red
    const headerRow = uploadSheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
    
    // Define required fields
    const requiredFields = EXCEL_TEMPLATE_CONFIG.REQUIRED_FIELDS;
    
    // Apply styling to each header cell
    headerRow.eachCell((cell, colNumber) => {
      const columnKey = uploadSheet.columns[colNumber - 1]?.key;
      if (requiredFields.includes(columnKey)) {
        // Red background for required fields
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0000' } };
      } else {
        // Blue background for optional fields
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '4472C4' } };
      }
    });

    // Hidden reference sheets
    const branchesSheet = workbook.addWorksheet('Branches');
    branchesSheet.state = 'veryHidden';
    branchesSheet.addRow(['BranchName']);
    
    // Use current branch data, ensuring proper formatting
    const currentBranchData = branchData || [];
    const branchesToAdd = currentBranchData;
    
    branchesToAdd.forEach((branch) => {
      if (branch && branch.branchName && typeof branch.branchName === 'string') {
        branchesSheet.addRow([branch.branchName.trim()]);
      }
    });

    const categoriesSheet = workbook.addWorksheet('Categories');
    categoriesSheet.state = 'veryHidden';
    categoriesSheet.addRow(['CategoryID', 'CategoryName']);
    if (masterData && masterData.length > 0) {
      masterData.forEach((cat) => categoriesSheet.addRow([cat.categoryId, cat.categoryName]));
    }

    const productsSheet = workbook.addWorksheet('Products');
    productsSheet.state = 'veryHidden';
    productsSheet.addRow(['CategoryID', 'CategoryName', 'ProductID', 'ProductName']);
    if (masterData && masterData.length > 0) {
      masterData.forEach((cat) => {
        cat.productLiteDTOS.forEach((prod) => {
          productsSheet.addRow([cat.categoryId, cat.categoryName, prod.id, prod.name]);
        });
      });
    }

    const uomsSheet = workbook.addWorksheet('UOMs');
    uomsSheet.state = 'veryHidden';
    uomsSheet.addRow(['ProductID', 'ProductName', 'UOMID', 'UOMName']);
    if (masterData && masterData.length > 0) {
      masterData.forEach((cat) => {
        cat.productLiteDTOS.forEach((prod) => {
          prod.uomData.forEach((uom) => uomsSheet.addRow([prod.id, prod.name, uom.id, uom.uomName]));
        });
      });
    }

    // Package Types sheet
    const packageTypesSheet = workbook.addWorksheet('PackageTypes');
    packageTypesSheet.state = 'veryHidden';
    packageTypesSheet.addRow(['PackageType']);
    
    // Use package data from backend, ensuring proper formatting
    const currentPackageData = packageData || [];
    const packageTypes = currentPackageData.length > 0 ? 
      [...new Set(currentPackageData.map(pkg => pkg.type).filter(type => type && typeof type === 'string' && type.trim() !== ''))] : 
      DEFAULT_PACKAGE_TYPES;
    
    packageTypes.forEach((type) => packageTypesSheet.addRow([type]));

    // Data validation for first N rows
    const rowCount = EXCEL_TEMPLATE_CONFIG.MAX_ROWS;
    const categoryNames = masterData && masterData.length > 0 ? masterData.map((c) => c.categoryName) : [];
    
    // Ensure branch names are properly formatted for Excel dropdown
    const branchNames = currentBranchData.length > 0 ? 
      currentBranchData.map(branch => branch.branchName).filter(name => name && typeof name === 'string' && name.trim() !== '').map(name => name.trim()) : 
      [];
    
    for (let row = 2; row <= rowCount + 1; row++) {
      // Branch dropdown (from backend) - dynamic reference to hidden sheet
      if (branchNames.length > 0) {
        uploadSheet.getCell(`A${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: ['=OFFSET(Branches!$A$2,0,0,COUNTA(Branches!$A:$A)-1,1)'],
          showErrorMessage: true,
          errorTitle: 'Invalid Branch',
          error: 'Please select a valid branch',
        };
      } else {
        // If no branches available, show a warning in the cell
        uploadSheet.getCell(`A${row}`).value = 'No branches available';
        uploadSheet.getCell(`A${row}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF00' } }; // Yellow background
      }

      // Category Name dropdown (static list)
      if (categoryNames.length > 0) {
        uploadSheet.getCell(`B${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [`"${categoryNames.join(',')}"`],
          showErrorMessage: true,
          errorTitle: 'Invalid Category',
          error: 'Please select a valid category',
        };
      }

      // Product Name dropdown, dependent on Category Name
      const productFormula = `=OFFSET(Products!$D$2,MATCH(B${row},Products!$B$2:$B$1000,0)-1,0,COUNTIF(Products!$B$2:$B$1000,B${row}),1)`;
      uploadSheet.getCell(`C${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [productFormula],
        showErrorMessage: true,
        errorTitle: 'Invalid Product',
        error: 'Please select a valid product for the chosen category',
      };

      // UOM Name dropdown, dependent on Product Name
      const uomFormula = `=OFFSET(UOMs!$D$2,MATCH(C${row},UOMs!$B$2:$B$1000,0)-1,0,COUNTIF(UOMs!$B$2:$B$1000,C${row}),1)`;
      uploadSheet.getCell(`D${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [uomFormula],
        showErrorMessage: true,
        errorTitle: 'Invalid UOM',
        error: 'Please select a valid unit of measure for the chosen product',
      };

      // Package Type dropdown
      uploadSheet.getCell(`E${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: ['=OFFSET(PackageTypes!$A$2,0,0,COUNTA(PackageTypes!$A:$A)-1,1)'],
        showErrorMessage: true,
        errorTitle: 'Invalid Package Type',
        error: 'Please select a valid package type',
      };

      // Quantity fields - set as number format
      uploadSheet.getCell(`F${row}`).numFmt = '0'; // packageQty
      uploadSheet.getCell(`G${row}`).numFmt = '0'; // totalItemQty
      
      // Date fields - set as text format for flexible date input
      uploadSheet.getCell(`H${row}`).numFmt = '@'; // deliveryDateFrom
      uploadSheet.getCell(`I${row}`).numFmt = '@'; // deliveryDateTo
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
    saveAs(new Blob([buffer]), `Order_Upload_Template_${new Date().toISOString().split('T')[0]}.xlsx`);
  } catch (error) {
    console.error('Error generating Excel file:', error);
    throw new Error('Failed to generate Excel template');
  }
};

// Parse Excel file
export const parseExcelFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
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
        const dataRows = rows.slice(1);
        
        // Filter out completely empty rows
        const nonEmptyRows = dataRows.filter(row => 
          row.some(cell => cell && cell.toString().trim() !== '')
        );
        
        resolve({
          headers,
          dataRows: nonEmptyRows,
          totalRows: dataRows.length,
          nonEmptyRows: nonEmptyRows.length
        });
      } catch (error) {
        reject(new Error('Failed to parse Excel file'));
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

// Validate Excel data
export const validateExcelData = async (headers, dataRows, masterData, branchData, excelValidationSchema) => {
  const validatedRows = [];
  let hasError = false;
  const failedRows = [];

  for (let rowIndex = 0; rowIndex < dataRows.length; rowIndex++) {
    const row = dataRows[rowIndex];
    const rowObj = {};
    
    // Map headers to row data
    Object.keys(excelValidationSchema.fields).forEach((key) => {
      const idx = headers.findIndex(
        (h) => h.toLowerCase() === key.toLowerCase()
      );
      rowObj[key] = idx !== -1 ? row[idx] : '';
    });
    
    // Clean the data before validation
    const cleanRowObj = {};
    Object.keys(rowObj).forEach(key => {
      const value = rowObj[key];
      if (value === '' || value === null || value === undefined) {
        cleanRowObj[key] = undefined;
      } else {
        cleanRowObj[key] = value;
      }
    });

    // Validate the row
    const { errors, warnings } = await validateExcelRow(cleanRowObj, masterData, branchData, excelValidationSchema);
    
    // Track failed rows
    if (Object.keys(errors).length > 0) {
      failedRows.push({
        rowNumber: rowIndex + 2,
        data: rowObj,
        errors,
        warnings,
      });
      hasError = true;
    }

    // Create result row with errors and warnings
    const resultRow = [];
    headers.forEach((header, idx) => {
      resultRow.push(row[idx] || '');
    });
    resultRow.push(errors);
    resultRow.push(warnings);
    
    validatedRows.push(resultRow);
  }

  return {
    validatedRows,
    hasError,
    failedRows
  };
};

// Validate individual Excel row
export const validateExcelRow = async (rowObj, masterData, branchData, excelValidationSchema) => {
  const errors = {};
  const warnings = {};
  
  try {
    await excelValidationSchema.validate(rowObj, { abortEarly: false });
  } catch (err) {
    if (err.inner) {
      err.inner.forEach((e) => {
        errors[e.path] = e.message;
      });
    }
  }

  // Enhanced name-to-ID validation
  if (rowObj.branchName && !errors.branchName) {
    const branchId = getBranchIdByName(rowObj.branchName, branchData);
    if (!branchId) {
      const validBranches = branchData.map(b => b.branchName).join(', ');
      errors.branchName = `${VALIDATION_MESSAGES.INVALID_BRANCH} "${rowObj.branchName}". Valid branches: ${validBranches || 'None available'}`;
    }
  }

  if (rowObj.categoryName && !errors.categoryName) {
    const categoryId = getCategoryIdByName(rowObj.categoryName, masterData);
    if (!categoryId) {
      const validCategories = masterData.map(c => c.categoryName).join(', ');
      errors.categoryName = `${VALIDATION_MESSAGES.INVALID_CATEGORY} "${rowObj.categoryName}". Valid categories: ${validCategories}`;
    }
  }

  if (rowObj.productName && !errors.productName) {
    const productId = getProductIdByName(rowObj.productName, masterData);
    if (!productId) {
      const validProducts = masterData
        .flatMap(cat => cat.productLiteDTOS)
        .map(prod => prod.name);
      errors.productName = `${VALIDATION_MESSAGES.INVALID_PRODUCT} "${rowObj.productName}". Valid products: ${validProducts.join(', ')}`;
    } else if (rowObj.categoryName) {
      // Check if product belongs to the specified category
      const category = masterData.find(cat => 
        cat.categoryName.toLowerCase().trim() === rowObj.categoryName.toLowerCase().trim()
      );
      if (category && !category.productLiteDTOS.find(prod => prod.id === productId)) {
        warnings.productName = `Product "${rowObj.productName}" does not belong to category "${rowObj.categoryName}"`;
      }
    }
  }

  if (rowObj.uomName && !errors.uomName) {
    const uomId = getUomIdByName(rowObj.uomName, rowObj.productName, masterData);
    if (!uomId) {
      const validUoms = masterData
        .flatMap(cat => cat.productLiteDTOS)
        .flatMap(prod => prod.uomData)
        .map(uom => uom.uomName);
      errors.uomName = `${VALIDATION_MESSAGES.INVALID_UOM} "${rowObj.uomName}". Valid UOMs: ${validUoms.join(', ')}`;
    } else if (rowObj.productName) {
      // Check if UOM belongs to the specified product
      for (const category of masterData) {
        const product = category.productLiteDTOS.find(prod => 
          prod.name.toLowerCase().trim() === rowObj.productName.toLowerCase().trim()
        );
        if (product && !product.uomData.find(uom => uom.id === uomId)) {
          warnings.uomName = `UOM "${rowObj.uomName}" does not belong to product "${rowObj.productName}"`;
          break;
        }
      }
    }
  }

  return { errors, warnings };
};

// Helper functions for validation (imported from transportOrderUtils)
const getCategoryIdByName = (categoryName, masterData) => {
  if (!categoryName || !masterData) return null;
  const category = masterData.find(cat => 
    cat.categoryName.toLowerCase().trim() === categoryName.toLowerCase().trim()
  );
  return category ? category.categoryId : null;
};

const getProductIdByName = (productName, masterData) => {
  if (!productName || !masterData) return null;
  for (const category of masterData) {
    const product = category.productLiteDTOS.find(prod => 
      prod.name.toLowerCase().trim() === productName.toLowerCase().trim()
    );
    if (product) return product.id;
  }
  return null;
};

const getUomIdByName = (uomName, productName, masterData) => {
  if (!uomName || !masterData) return null;
  const targetName = String(uomName).trim().toLowerCase();

  // If product context is provided, resolve within that product only
  if (productName) {
    const targetProductName = String(productName).trim().toLowerCase();
    for (const category of masterData) {
      const product = category.productLiteDTOS.find(
        p => String(p.name).trim().toLowerCase() === targetProductName
      );
      if (product) {
        const uom = product.uomData.find(
          u => String(u.uomName).trim().toLowerCase() === targetName
        );
        return uom ? uom.id : null;
      }
    }
    return null;
  }

  // Fallback: search globally
  for (const category of masterData) {
    for (const product of category.productLiteDTOS) {
      const uom = product.uomData.find(
        u => String(u.uomName).trim().toLowerCase() === targetName
      );
      if (uom) return uom.id;
    }
  }
  return null;
};

const getBranchIdByName = (branchName, branchData) => {
  if (!branchName || !branchData) return null;
  const branch = branchData.find(branch => 
    branch.branchName.toLowerCase().trim() === branchName.toLowerCase().trim()
  );
  return branch ? branch.id : null;
};
