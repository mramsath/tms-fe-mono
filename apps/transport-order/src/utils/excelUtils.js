import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';
import {
  EXCEL_TEMPLATE_CONFIG,
  DEFAULT_PACKAGE_TYPES,
} from '../constants/transportOrderConstants';
import {
  validateExcelData,
  validateExcelRow,
} from '../validation/transportOrderValidation';

// Generate Excel template
// preset: 'default' | 'morning' | 'evening' - controls the pre-filled order/delivery times
export const generateExcelTemplate = async (
  masterData,
  branchData,
  packageData,
  preset = 'morning'
) => {
  try {
    const workbook = new ExcelJS.Workbook();

    // Main sheet with required columns only
    // Required fields first: branchName, orderDate, orderTime, deliveryDate, deliveryTime
    const uploadSheet = workbook.addWorksheet('OrderUpload');
    uploadSheet.columns = [
      { header: 'branchName', key: 'branchName', width: 25 },
      { header: 'orderDate', key: 'orderDate', width: 18 },
      { header: 'orderTime', key: 'orderTime', width: 14 },
      { header: 'deliveryDate', key: 'deliveryDate', width: 20 },
      { header: 'deliveryTime', key: 'deliveryTime', width: 14 },
      { header: 'categoryName', key: 'categoryName', width: 20 },
      { header: 'productName', key: 'productName', width: 25 },
      { header: 'uomName', key: 'uomName', width: 22 },
      { header: 'packageType', key: 'packageType', width: 20 },
      { header: 'packageQty', key: 'packageQty', width: 15 },
      { header: 'totalItemQty', key: 'totalItemQty', width: 15 },
      { header: 'priority', key: 'priority', width: 14 },
    ];

    // Style header with required fields highlighted in red
    const headerRow = uploadSheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };

    // Define required fields - delivery and order date/time required
    const requiredFields = [
      'branchName',
      'deliveryDate',
      'deliveryTime',
      'orderDate',
      'orderTime',
    ];

    // Apply styling to each header cell
    headerRow.eachCell((cell, colNumber) => {
      const columnKey = uploadSheet.columns[colNumber - 1]?.key;
      if (requiredFields.includes(columnKey)) {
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

    // Hidden reference sheets
    const branchesSheet = workbook.addWorksheet('Branches');
    branchesSheet.state = 'veryHidden';
    branchesSheet.addRow(['BranchName']);

    // Use current branch data, ensuring proper formatting
    const currentBranchData = branchData || [];
    const branchesToAdd = currentBranchData;

    branchesToAdd.forEach((branch) => {
      if (
        branch &&
        branch.branchName &&
        typeof branch.branchName === 'string'
      ) {
        branchesSheet.addRow([branch.branchName.trim()]);
      }
    });

    const categoriesSheet = workbook.addWorksheet('Categories');
    categoriesSheet.state = 'veryHidden';
    categoriesSheet.addRow(['CategoryID', 'CategoryName']);
    if (masterData && masterData.length > 0) {
      masterData.forEach((cat) =>
        categoriesSheet.addRow([cat.categoryId, cat.categoryName])
      );
    }

    const productsSheet = workbook.addWorksheet('Products');
    productsSheet.state = 'veryHidden';
    productsSheet.addRow([
      'CategoryID',
      'CategoryName',
      'ProductID',
      'ProductName',
    ]);
    if (masterData && masterData.length > 0) {
      masterData.forEach((cat) => {
        cat.productLiteDTOS.forEach((prod) => {
          productsSheet.addRow([
            cat.categoryId,
            cat.categoryName,
            prod.id,
            prod.name,
          ]);
        });
      });
    }

    const uomsSheet = workbook.addWorksheet('UOMs');
    uomsSheet.state = 'veryHidden';
    uomsSheet.addRow(['ProductID', 'ProductName', 'UOMID', 'UOMName']);
    if (masterData && masterData.length > 0) {
      masterData.forEach((cat) => {
        cat.productLiteDTOS.forEach((prod) => {
          prod.uomData.forEach((uom) =>
            uomsSheet.addRow([prod.id, prod.name, uom.id, uom.uomName])
          );
        });
      });
    }

    // Package Types sheet
    const packageTypesSheet = workbook.addWorksheet('PackageTypes');
    packageTypesSheet.state = 'veryHidden';
    packageTypesSheet.addRow(['PackageType', 'PackageTypeId']);

    // Use package data from backend, ensuring proper formatting
    const currentPackageData = packageData || [];
    if (currentPackageData.length > 0) {
      // If packageData comes from API with name and packageTypeId fields
      currentPackageData.forEach((pkg) => {
        const packageName = pkg.type || pkg.name;
        const packageId = pkg.id || pkg.packageTypeId;
        if (
          packageName &&
          typeof packageName === 'string' &&
          packageName.trim() !== ''
        ) {
          packageTypesSheet.addRow([packageName.trim(), packageId || '']);
        }
      });
    } else {
      // Fallback to default types if no data available
      DEFAULT_PACKAGE_TYPES.forEach((type) =>
        packageTypesSheet.addRow([type, ''])
      );
    }

    // Hidden sheets for Order Statuses and Priorities
    const statusesSheet = workbook.addWorksheet('OrderStatuses');
    statusesSheet.state = 'veryHidden';
    statusesSheet.addRow(['OrderStatus']);
    ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].forEach((s) =>
      statusesSheet.addRow([s])
    );

    const prioritiesSheet = workbook.addWorksheet('Priorities');
    prioritiesSheet.state = 'veryHidden';
    prioritiesSheet.addRow(['Priority']);
    ['LOW', 'MEDIUM', 'HIGH'].forEach((p) => prioritiesSheet.addRow([p]));

    // Hidden lists for dates and times
    const dateOptionsSheet = workbook.addWorksheet('DateOptions');
    dateOptionsSheet.state = 'veryHidden';
    dateOptionsSheet.addRow(['Date']);
    try {
      const todayLocal = new Date();
      for (let i = 0; i < 5; i++) {
        const d = new Date(
          todayLocal.getFullYear(),
          todayLocal.getMonth(),
          todayLocal.getDate() + i
        );
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        dateOptionsSheet.addRow([`${y}-${m}-${day}`]);
      }
    } catch {
      const d = new Date();
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      dateOptionsSheet.addRow([`${y}-${m}-${day}`]);
    }
    const dateLastRow = dateOptionsSheet.lastRow?.number || 2;

    const timeOptionsSheet = workbook.addWorksheet('TimeOptions');
    timeOptionsSheet.state = 'veryHidden';
    timeOptionsSheet.addRow(['Time']);
    // Fixed time options as per requirement
    let fixedTimeSlots = [
      '04:00',
      '04:30',
      '05:00',
      '05:30',
      '06:00',
      '06:30',
      '07:00',
      '16:00',
      '16:30',
      '17:00',
      '19:00',
      '19:30',
      '20:00',
    ];

    // If user provided custom preset times, ensure they appear in the time options
    try {
      if (preset && typeof preset === 'object' && preset.type === 'custom') {
        const cOrder = preset.order;
        const cDelivery = preset.delivery;
        if (cOrder && !fixedTimeSlots.includes(cOrder))
          fixedTimeSlots.push(cOrder);
        if (cDelivery && !fixedTimeSlots.includes(cDelivery))
          fixedTimeSlots.push(cDelivery);
      }
    } catch (e) {
      // ignore
    }

    // Deduplicate and sort times for nicer ordering (HH:mm sort)
    fixedTimeSlots = Array.from(new Set(fixedTimeSlots)).sort();
    fixedTimeSlots.forEach((t) => timeOptionsSheet.addRow([t]));
    const timeLastRow = timeOptionsSheet.lastRow?.number || 2;

    // Data validation for first N rows
    const rowCount = EXCEL_TEMPLATE_CONFIG.MAX_ROWS;
    const categoryNames =
      masterData && masterData.length > 0
        ? masterData.map((c) => c.categoryName)
        : [];

    // Ensure branch names are properly formatted for Excel dropdown
    const branchNames =
      currentBranchData.length > 0
        ? currentBranchData
            .map((branch) => branch.branchName)
            .filter(
              (name) => name && typeof name === 'string' && name.trim() !== ''
            )
            .map((name) => name.trim())
        : [];

    // Get today's date in YYYY-MM-DD format
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(
      today.getMonth() + 1
    ).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    // Preset mapping - user-facing presets for download template
    const presetMap = {
      morning: { order: '04:00', delivery: '06:00' },
      evening: { order: '06:00', delivery: '16:00' },
    };

    let defaultOrderTime = '04:00';
    let defaultDeliveryTime = '06:00';

    // Support either string presets ('morning'|'evening') or custom object
    if (preset && typeof preset === 'object') {
      // Expecting { type: 'custom', order: 'HH:mm', delivery: 'HH:mm' }
      if (preset.type === 'custom') {
        if (preset.order && typeof preset.order === 'string')
          defaultOrderTime = preset.order;
        if (preset.delivery && typeof preset.delivery === 'string')
          defaultDeliveryTime = preset.delivery;
      } else if (typeof preset.type === 'string' && presetMap[preset.type]) {
        defaultOrderTime = presetMap[preset.type].order;
        defaultDeliveryTime = presetMap[preset.type].delivery;
      }
    } else {
      const key = String(preset || 'morning');
      if (presetMap[key]) {
        defaultOrderTime = presetMap[key].order;
        defaultDeliveryTime = presetMap[key].delivery;
      }
    }

    // Pre-fill rows with branches and today's date
    if (branchNames.length > 0) {
      for (let i = 0; i < branchNames.length; i++) {
        const row = i + 2; // Start from row 2 (after header)
        uploadSheet.addRow({
          branchName: branchNames[i],
          orderDate: todayStr,
          orderTime: defaultOrderTime,
          deliveryDate: todayStr,
          deliveryTime: defaultDeliveryTime,
          categoryName: '',
          productName: '',
          uomName: '',
          packageType: 'Crate',
          packageQty: '',
          totalItemQty: '',
          priority: '',
        });
      }
    }

    for (let row = 2; row <= rowCount + 1; row++) {
      // Column A: branchName (required)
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
        uploadSheet.getCell(`A${row}`).fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFFF00' },
        };
      }

      // Column B: orderDate (required)
      uploadSheet.getCell(`B${row}`).numFmt = '@';
      uploadSheet.getCell(`B${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [`=DateOptions!$A$2:$A$${dateLastRow}`],
        showErrorMessage: true,
        errorStyle: 'warning',
        errorTitle: 'Invalid Order Date',
        error: 'Select a date from the next 5 days list (YYYY-MM-DD)',
      };

      // Column C: orderTime (required)
      uploadSheet.getCell(`C${row}`).numFmt = '@';
      uploadSheet.getCell(`C${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [`=TimeOptions!$A$2:$A$${timeLastRow}`],
        showErrorMessage: true,
        errorStyle: 'warning',
        errorTitle: 'Invalid Order Time',
        error: 'Select a valid order time (HH:mm)',
      };

      // Column D: deliveryDate (required)
      uploadSheet.getCell(`D${row}`).numFmt = '@';
      uploadSheet.getCell(`D${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [`=DateOptions!$A$2:$A$${dateLastRow}`],
        showErrorMessage: true,
        errorStyle: 'warning',
        errorTitle: 'Invalid Delivery Date',
        error: 'Select a delivery date from the next 5 days (YYYY-MM-DD)',
      };

      // Column E: deliveryTime (required)
      uploadSheet.getCell(`E${row}`).numFmt = '@';
      uploadSheet.getCell(`E${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [`=TimeOptions!$A$2:$A$${timeLastRow}`],
        showErrorMessage: true,
        errorStyle: 'warning',
        errorTitle: 'Invalid Delivery Time',
        error: 'Select a valid delivery time (HH:mm)',
      };

      // Column F: categoryName
      if (categoryNames.length > 0) {
        uploadSheet.getCell(`F${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [`"${categoryNames.join(',')}"`],
          showErrorMessage: true,
          errorTitle: 'Invalid Category',
          error: 'Please select a valid category',
        };
      }

      // Column G: productName (dependent on category)
      const productFormula = `=OFFSET(Products!$D$2,MATCH(F${row},Products!$B$2:$B$1000,0)-1,0,COUNTIF(Products!$B$2:$B$1000,F${row}),1)`;
      uploadSheet.getCell(`G${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [productFormula],
        showErrorMessage: true,
        errorTitle: 'Invalid Product',
        error: 'Please select a valid product for the chosen category',
      };

      // Column H: uomName (dependent on product)
      const uomFormula = `=OFFSET(UOMs!$D$2,MATCH(G${row},UOMs!$B$2:$B$1000,0)-1,0,COUNTIF(UOMs!$B$2:$B$1000,G${row}),1)`;
      uploadSheet.getCell(`H${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [uomFormula],
        showErrorMessage: true,
        errorTitle: 'Invalid UOM',
        error: 'Please select a valid unit of measure for the chosen product',
      };

      // Column I: packageType
      uploadSheet.getCell(`I${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [
          '=OFFSET(PackageTypes!$A$2,0,0,COUNTA(PackageTypes!$A:$A)-1,1)',
        ],
        showErrorMessage: true,
        errorTitle: 'Invalid Package Type',
        error: 'Please select a valid package type',
      };

      // Column J: packageQty (number format)
      uploadSheet.getCell(`J${row}`).numFmt = '0';

      // Column K: totalItemQty (number format)
      uploadSheet.getCell(`K${row}`).numFmt = '0';

      // Column L: priority
      uploadSheet.getCell(`L${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: ['=OFFSET(Priorities!$A$2,0,0,COUNTA(Priorities!$A:$A)-1,1)'],
        showErrorMessage: true,
        errorTitle: 'Invalid Priority',
        error: 'Please select a valid priority',
      };
    }

    // No borders

    // Download
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer]),
      `Order_Upload_Template_${new Date().toISOString().split('T')[0]}.xlsx`
    );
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
      { header: 'categoryId', key: 'categoryId', width: 15 },
      { header: 'uomData', key: 'uomData', width: 30 },
      { header: 'baseUom', key: 'baseUom', width: 15 },
      {
        header: 'transportableVehicleCategory',
        key: 'transportableVehicleCategory',
        width: 25,
      },
      { header: 'isPerishable', key: 'isPerishable', width: 15 },
      { header: 'expiryDate', key: 'expiryDate', width: 20 },
      { header: 'erpReference', key: 'erpReference', width: 20 },
      { header: 'height', key: 'height', width: 12 },
      { header: 'heightUnit', key: 'heightUnit', width: 12 },
      { header: 'weight', key: 'weight', width: 12 },
      { header: 'weightUnit', key: 'weightUnit', width: 12 },
      { header: 'volume', key: 'volume', width: 12 },
      { header: 'volumeUnit', key: 'volumeUnit', width: 12 },
    ];

    // Style header
    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
    headerRow.eachCell((cell, colNumber) => {
      const columnKey = sheet.columns[colNumber - 1]?.key;
      if (
        [
          'name',
          'itemCode',
          'categoryId',
          'baseUom',
          'transportableVehicleCategory',
          'height',
          'heightUnit',
          'weight',
          'weightUnit',
          'volume',
          'volumeUnit',
        ].includes(columnKey)
      ) {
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

    // Create hidden UOM reference sheet
    const uomSheet = workbook.addWorksheet('UOM Options');
    uomSheet.state = 'veryHidden';
    uomSheet.addRow(['UOMCode', 'UOMName']);

    // Add UOM data to hidden sheet (similar to product form)
    const uomMasterData = [
      { code: 'KG', name: 'Kilogram' },
      { code: 'G', name: 'Gram' },
      { code: 'LB', name: 'Pound' },
      { code: 'L', name: 'Liter' },
      { code: 'ML', name: 'Milliliter' },
      { code: 'M', name: 'Meter' },
      { code: 'CM', name: 'Centimeter' },
      { code: 'MM', name: 'Millimeter' },
      { code: 'FT', name: 'Feet' },
      { code: 'INCH', name: 'Inch' },
      { code: 'M3', name: 'Cubic Meter' },
      { code: 'CM3', name: 'Cubic Centimeter' },
      { code: 'BOX', name: 'Box' },
      { code: 'CARTON', name: 'Carton' },
      { code: 'PALLET', name: 'Pallet' },
      { code: 'BUNDLE', name: 'Bundle' },
      { code: 'SET', name: 'Set' },
    ];

    uomMasterData.forEach((uom) => {
      uomSheet.addRow([uom.code, uom.name]);
    });

    // Add data validation for predefined values
    const rowCount = 10;
    for (let row = 2; row <= rowCount + 1; row++) {
      // Category ID - numeric validation
      sheet.getCell(`C${row}`).dataValidation = {
        type: 'whole',
        operator: 'greaterThan',
        formulae: [0],
        showErrorMessage: true,
        errorTitle: 'Invalid Category ID',
        error: 'Please enter a valid category ID (number greater than 0)',
      };

      // Base UOM dropdown
      sheet.getCell(`E${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: ['"piece,box,pallet,bundle,set"'],
        showErrorMessage: true,
        errorTitle: 'Invalid Base UOM',
        error: 'Please select a valid base unit of measure',
      };

      // Transportable Vehicle Category dropdown
      sheet.getCell(`F${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: ['"Truck,Van,Bike"'],
        showErrorMessage: true,
        errorTitle: 'Invalid Vehicle Category',
        error: 'Please select a valid transportable vehicle category',
      };

      // Is Perishable dropdown
      sheet.getCell(`G${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: ['"true,false"'],
        showErrorMessage: true,
        errorTitle: 'Invalid Perishable Value',
        error: 'Please select true or false',
      };

      // Height Unit dropdown
      sheet.getCell(`K${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: ['"cm,m,ft,inch"'],
        showErrorMessage: true,
        errorTitle: 'Invalid Height Unit',
        error: 'Please select a valid height unit',
      };

      // Weight Unit dropdown
      sheet.getCell(`M${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: ['"kg,g,mg"'],
        showErrorMessage: true,
        errorTitle: 'Invalid Weight Unit',
        error: 'Please select a valid weight unit',
      };

      // Volume Unit dropdown
      sheet.getCell(`O${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: ['"m³,cm³"'],
        showErrorMessage: true,
        errorTitle: 'Invalid Volume Unit',
        error: 'Please select a valid volume unit',
      };

      // Set number format for numeric fields
      sheet.getCell(`J${row}`).numFmt = '0.00'; // height
      sheet.getCell(`L${row}`).numFmt = '0.00'; // weight
      sheet.getCell(`N${row}`).numFmt = '0.00'; // volume
    }

    // Add sample rows
    for (let i = 0; i < 5; i++) {
      sheet.addRow(new Array(15).fill('')); // 15 columns for the specified keys
    }

    // No borders

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer]),
      `Product_Upload_Template_${new Date().toISOString().split('T')[0]}.xlsx`
    );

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

    // Add sample rows
    for (let i = 0; i < 5; i++) {
      sheet.addRow(new Array(2).fill(''));
    }

    // No borders

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer]),
      `Category_Upload_Template_${new Date().toISOString().split('T')[0]}.xlsx`
    );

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
      { header: 'description', key: 'description', width: 30 },
    ];

    // Style header
    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
    headerRow.eachCell((cell, colNumber) => {
      const columnKey = sheet.columns[colNumber - 1]?.key;
      if (columnKey === 'name') {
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

    // Add sample rows
    for (let i = 0; i < 5; i++) {
      sheet.addRow(new Array(2).fill(''));
    }

    // No borders

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer]),
      `Package_Upload_Template_${new Date().toISOString().split('T')[0]}.xlsx`
    );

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

// Re-export validation functions for backward compatibility
export { validateExcelData, validateExcelRow };
