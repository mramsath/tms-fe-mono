import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';
import { 
  EXCEL_TEMPLATE_CONFIG, 
  DEFAULT_PACKAGE_TYPES
} from '../constants/transportOrderConstants';
import { validateExcelData, validateExcelRow } from '../validation/transportOrderValidation';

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
      { header: 'deliveryDateFrom', key: 'deliveryDateFrom', width: 20 }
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
      
      // Date field - set as text format for flexible date input
      uploadSheet.getCell(`H${row}`).numFmt = '@'; // deliveryDateFrom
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

// Generate Product Excel template
export const generateProductExcelTemplate = async (categoryData = []) => {
  try {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Product Upload');
    
    sheet.columns = [
      { header: 'name', key: 'name', width: 25 },
      { header: 'itemCode', key: 'itemCode', width: 20 },
      { header: 'categoryName', key: 'categoryName', width: 20 },
      { header: 'baseUom', key: 'baseUom', width: 15 },
      { header: 'transportableVehicleCategory', key: 'transportableVehicleCategory', width: 25 },
      { header: 'isPerishable', key: 'isPerishable', width: 15 },
      { header: 'expiryDate', key: 'expiryDate', width: 20 },
      { header: 'erpReference', key: 'erpReference', width: 20 },
      { header: 'height', key: 'height', width: 12 },
      { header: 'heightUnit', key: 'heightUnit', width: 12 },
      { header: 'weight', key: 'weight', width: 12 },
      { header: 'weightUnit', key: 'weightUnit', width: 12 },
      { header: 'volume', key: 'volume', width: 12 },
      { header: 'volumeUnit', key: 'volumeUnit', width: 12 },
      { header: 'width', key: 'width', width: 12 },
      { header: 'length', key: 'length', width: 12 },
      { header: 'quantity', key: 'quantity', width: 12 },
      { header: 'temperatureControlled', key: 'temperatureControlled', width: 18 },
      { header: 'hazardousMaterial', key: 'hazardousMaterial', width: 18 },
      { header: 'fragility', key: 'fragility', width: 15 },
      { header: 'orientation', key: 'orientation', width: 15 },
      { header: 'handlingInstructions', key: 'handlingInstructions', width: 25 },
      { header: 'handlingCharge', key: 'handlingCharge', width: 18 },
      { header: 'active', key: 'active', width: 12 }
    ];

    // Style header
    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
    headerRow.eachCell((cell, colNumber) => {
      const columnKey = sheet.columns[colNumber - 1]?.key;
      if (['name', 'itemCode', 'categoryName', 'baseUom', 'transportableVehicleCategory', 'height', 'heightUnit', 'weight', 'weightUnit', 'volume', 'volumeUnit', 'active'].includes(columnKey)) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0000' } };
      } else {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '4472C4' } };
      }
    });

    // Create hidden categories reference sheet
    const categoriesSheet = workbook.addWorksheet('Categories');
    categoriesSheet.state = 'veryHidden';
    categoriesSheet.addRow(['CategoryID', 'CategoryName']);
    
    // Add category data to hidden sheet
    if (categoryData && categoryData.length > 0) {
      categoryData.forEach((category) => {
        categoriesSheet.addRow([category.id, category.name]);
      });
    } else {
      // Add some default categories if none provided
      categoriesSheet.addRow([1, 'Electronics']);
      categoriesSheet.addRow([2, 'Clothing']);
      categoriesSheet.addRow([3, 'Food']);
      categoriesSheet.addRow([4, 'Books']);
      categoriesSheet.addRow([5, 'Home & Garden']);
    }

    // Add data validation for predefined values
    const rowCount = 10;
    for (let row = 2; row <= rowCount + 1; row++) {
      // Category Name dropdown (from hidden sheet)
      sheet.getCell(`C${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: ['=OFFSET(Categories!$B$2,0,0,COUNTA(Categories!$B:$B)-1,1)'],
        showErrorMessage: true,
        errorTitle: 'Invalid Category',
        error: 'Please select a valid category name',
      };

      // Base UOM dropdown
      sheet.getCell(`D${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: ['"piece,box,pallet,bundle,set"'],
        showErrorMessage: true,
        errorTitle: 'Invalid Base UOM',
        error: 'Please select a valid base unit of measure',
      };

      // Transportable Vehicle Category dropdown
      sheet.getCell(`E${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: ['"Truck,Van,Bike"'],
        showErrorMessage: true,
        errorTitle: 'Invalid Vehicle Category',
        error: 'Please select a valid transportable vehicle category',
      };

      // Is Perishable dropdown
      sheet.getCell(`F${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: ['"true,false"'],
        showErrorMessage: true,
        errorTitle: 'Invalid Perishable Value',
        error: 'Please select true or false',
      };

      // Height Unit dropdown
      sheet.getCell(`J${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: ['"cm,m,ft,inch"'],
        showErrorMessage: true,
        errorTitle: 'Invalid Height Unit',
        error: 'Please select a valid height unit',
      };

      // Weight Unit dropdown
      sheet.getCell(`L${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: ['"kg,g,mg"'],
        showErrorMessage: true,
        errorTitle: 'Invalid Weight Unit',
        error: 'Please select a valid weight unit',
      };

      // Volume Unit dropdown
      sheet.getCell(`N${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: ['"m³,cm³"'],
        showErrorMessage: true,
        errorTitle: 'Invalid Volume Unit',
        error: 'Please select a valid volume unit',
      };

      // Temperature Controlled dropdown
      sheet.getCell(`R${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: ['"true,false"'],
        showErrorMessage: true,
        errorTitle: 'Invalid Temperature Controlled Value',
        error: 'Please select true or false',
      };

      // Hazardous Material dropdown
      sheet.getCell(`S${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: ['"true,false"'],
        showErrorMessage: true,
        errorTitle: 'Invalid Hazardous Material Value',
        error: 'Please select true or false',
      };

      // Active dropdown
      sheet.getCell(`Y${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: ['"true,false"'],
        showErrorMessage: true,
        errorTitle: 'Invalid Active Value',
        error: 'Please select true or false',
      };

      // Set number format for numeric fields
      sheet.getCell(`I${row}`).numFmt = '0.00'; // height
      sheet.getCell(`K${row}`).numFmt = '0.00'; // weight
      sheet.getCell(`M${row}`).numFmt = '0.00'; // volume
      sheet.getCell(`O${row}`).numFmt = '0.00'; // width
      sheet.getCell(`P${row}`).numFmt = '0.00'; // length
      sheet.getCell(`Q${row}`).numFmt = '0.00'; // quantity
      sheet.getCell(`V${row}`).numFmt = '0.00'; // handlingCharge
    }

    // Add sample rows
    for (let i = 0; i < 5; i++) {
      sheet.addRow(new Array(24).fill(''));
    }

    // Add borders
    sheet.eachRow((row) => {
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        };
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), `Product_Upload_Template_${new Date().toISOString().split('T')[0]}.xlsx`);
    
    return true;
  } catch (error) {
    console.error('Error generating product template:', error);
    throw new Error('Failed to generate product template');
  }
};

// Generate Category Excel template
export const generateCategoryExcelTemplate = async () => {
  try {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Category Upload');
    
    sheet.columns = [
      { header: 'name', key: 'name', width: 25 },
      { header: 'description', key: 'description', width: 30 },
    ];

    // Style header
    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
    headerRow.eachCell((cell, colNumber) => {
      const columnKey = sheet.columns[colNumber - 1]?.key;
      if (columnKey === 'name') {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0000' } };
      } else {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '4472C4' } };
      }
    });

    // Add sample rows
    for (let i = 0; i < 5; i++) {
      sheet.addRow(new Array(2).fill(''));
    }

    // Add borders
    sheet.eachRow((row) => {
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        };
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), `Category_Upload_Template_${new Date().toISOString().split('T')[0]}.xlsx`);
    
    return true;
  } catch (error) {
    console.error('Error generating category template:', error);
    throw new Error('Failed to generate category template');
  }
};

// Generate Package Excel template
export const generatePackageExcelTemplate = async () => {
  try {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Package Upload');
    
    sheet.columns = [
      { header: 'name', key: 'name', width: 25 },
      { header: 'description', key: 'description', width: 30 }
    ];

    // Style header
    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
    headerRow.eachCell((cell, colNumber) => {
      const columnKey = sheet.columns[colNumber - 1]?.key;
      if (columnKey === 'name') {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0000' } };
      } else {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '4472C4' } };
      }
    });

    // Add sample rows
    for (let i = 0; i < 5; i++) {
      sheet.addRow(new Array(2).fill(''));
    }

    // Add borders
    sheet.eachRow((row) => {
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        };
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), `Package_Upload_Template_${new Date().toISOString().split('T')[0]}.xlsx`);
    
    return true;
  } catch (error) {
    console.error('Error generating package template:', error);
    throw new Error('Failed to generate package template');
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

// Re-export validation functions for backward compatibility
export { validateExcelData, validateExcelRow };


