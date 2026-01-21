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

    // Main sheet
    const uploadSheet = workbook.addWorksheet('OrderUpload');
    uploadSheet.columns = [
      { header: 'branchName', key: 'branchName', width: 25 },
      { header: 'orderDate', key: 'orderDate', width: 18 },
      { header: 'orderTime', key: 'orderTime', width: 14 },
      { header: 'deliveryDate', key: 'deliveryDate', width: 20 },
      { header: 'deliveryTime', key: 'deliveryTime', width: 14 },
      { header: 'categoryName', key: 'categoryName', width: 20 },
      { header: 'productName', key: 'productName', width: 25 },
      { header: 'totalItemQty', key: 'totalItemQty', width: 15 },
      { header: 'uomName', key: 'uomName', width: 22 },
      { header: 'packageQty', key: 'packageQty', width: 15 },
      { header: 'packageType', key: 'packageType', width: 20 },
      { header: 'priority', key: 'priority', width: 14 },
    ];

    // Header styling
    const headerRow = uploadSheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
    const requiredFields = [
      'branchName',
      'deliveryDate',
      'deliveryTime',
      'orderDate',
      'orderTime',
    ];
    headerRow.eachCell((cell, colNumber) => {
      const columnKey = uploadSheet.columns[colNumber - 1]?.key;
      if (requiredFields.includes(columnKey)) {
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

    // Hidden sheets
    const branchesSheet = workbook.addWorksheet('Branches');
    branchesSheet.state = 'veryHidden';
    branchesSheet.addRow(['BranchName']);
    const currentBranchData = branchData || [];
    const branchNames = currentBranchData
      .map((b) => b.branchName)
      .filter((n) => n && typeof n === 'string' && n.trim() !== '')
      .map((n) => n.trim());
    branchNames.forEach((b) => branchesSheet.addRow([b]));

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

    const packageTypesSheet = workbook.addWorksheet('PackageTypes');
    packageTypesSheet.state = 'veryHidden';
    packageTypesSheet.addRow(['PackageType', 'PackageTypeId']);
    const currentPackageData = packageData || [];
    if (currentPackageData.length > 0) {
      currentPackageData.forEach((pkg) => {
        const packageName = pkg.type || pkg.name;
        const packageId = pkg.id || pkg.packageTypeId;
        if (packageName && packageName.trim() !== '') {
          packageTypesSheet.addRow([packageName.trim(), packageId || '']);
        }
      });
    } else {
      DEFAULT_PACKAGE_TYPES.forEach((type) =>
        packageTypesSheet.addRow([type, ''])
      );
    }

    const statusesSheet = workbook.addWorksheet('OrderStatuses');
    statusesSheet.state = 'veryHidden';
    statusesSheet.addRow(['OrderStatus']);
    ['PENDING', 'CANCELLED'].forEach((s) => statusesSheet.addRow([s]));

    const prioritiesSheet = workbook.addWorksheet('Priorities');
    prioritiesSheet.state = 'veryHidden';
    prioritiesSheet.addRow(['Priority']);
    ['LOW', 'MEDIUM', 'HIGH'].forEach((p) => prioritiesSheet.addRow([p]));

    const dateOptionsSheet = workbook.addWorksheet('DateOptions');
    dateOptionsSheet.state = 'veryHidden';
    dateOptionsSheet.addRow(['Date']);
    const todayLocal = new Date();

    const timeOptionsSheet = workbook.addWorksheet('TimeOptions');
    timeOptionsSheet.state = 'veryHidden';
    timeOptionsSheet.addRow(['Time']);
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
    if (preset && typeof preset === 'object' && preset.type === 'custom') {
      const cOrder = preset.order;
      const cDelivery = preset.delivery;
      if (cOrder && !fixedTimeSlots.includes(cOrder))
        fixedTimeSlots.push(cOrder);
      if (cDelivery && !fixedTimeSlots.includes(cDelivery))
        fixedTimeSlots.push(cDelivery);
    }
    fixedTimeSlots = Array.from(new Set(fixedTimeSlots)).sort();
    fixedTimeSlots.forEach((t) => timeOptionsSheet.addRow([t]));
    const timeLastRow = timeOptionsSheet.lastRow?.number || 2;

    // Preset mapping
    const presetMap = {
      morning: { order: '04:00', delivery: '06:00' },
      evening: { order: '06:00', delivery: '16:00' },
    };
    let defaultOrderTime = '04:00';
    let defaultDeliveryTime = '06:00';
    if (preset && typeof preset === 'object') {
      if (preset.type === 'custom') {
        if (preset.order) defaultOrderTime = preset.order;
        if (preset.delivery) defaultDeliveryTime = preset.delivery;
      } else if (typeof preset.type === 'string' && presetMap[preset.type]) {
        defaultOrderTime = presetMap[preset.type].order;
        defaultDeliveryTime = presetMap[preset.type].delivery;
      }
    } else if (presetMap[preset]) {
      defaultOrderTime = presetMap[preset].order;
      defaultDeliveryTime = presetMap[preset].delivery;
    }

    // Allow custom base dates for pre-fill when preset.type === 'custom'
    const formatLocalYyyyMmDd = (dateObj) => {
      const y = dateObj.getFullYear();
      const m = String(dateObj.getMonth() + 1).padStart(2, '0');
      const d = String(dateObj.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    };

    const customOrderDate =
      preset && typeof preset === 'object' && preset.type === 'custom'
        ? preset.orderDate
        : null;
    const customDeliveryDate =
      preset && typeof preset === 'object' && preset.type === 'custom'
        ? preset.deliveryDate
        : null;

    const baseDateSource =
      (customDeliveryDate && new Date(customDeliveryDate)) ||
      (customOrderDate && new Date(customOrderDate)) ||
      todayLocal;
    const baseDate = Number.isNaN(baseDateSource?.getTime())
      ? todayLocal
      : baseDateSource;

    // Build date options starting from the base date so chosen dates are selectable
    for (let i = 0; i < 5; i++) {
      const d = new Date(
        baseDate.getFullYear(),
        baseDate.getMonth(),
        baseDate.getDate() + i
      );
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      dateOptionsSheet.addRow([`${y}-${m}-${day}`]);
    }
    const dateLastRow = dateOptionsSheet.lastRow?.number || 2;

    const orderDatePrefill = customOrderDate
      ? formatLocalYyyyMmDd(
          Number.isNaN(new Date(customOrderDate).getTime())
            ? baseDate
            : new Date(customOrderDate)
        )
      : formatLocalYyyyMmDd(baseDate);
    const deliveryDatePrefill = customDeliveryDate
      ? formatLocalYyyyMmDd(
          Number.isNaN(new Date(customDeliveryDate).getTime())
            ? baseDate
            : new Date(customDeliveryDate)
        )
      : formatLocalYyyyMmDd(baseDate);

    // --- Pre-fill rows for all branches × categories × products ---
    if (branchNames.length > 0 && masterData.length > 0) {
      branchNames.forEach((branchName) => {
        masterData.forEach((category) => {
          category.productLiteDTOS.forEach((product) => {
            const defaultUOM = product.uomData[0]?.uomName || '';
            uploadSheet.addRow({
              branchName,
              orderDate: orderDatePrefill,
              orderTime: defaultOrderTime,
              deliveryDate: deliveryDatePrefill,
              deliveryTime: defaultDeliveryTime,
              categoryName: category.categoryName,
              productName: product.name,
              uomName: defaultUOM,
              packageType: 'Crate',
              packageQty: 0,
              totalItemQty: 0,
              priority: '',
            });
          });
        });
      });
    }

    // --- Data validations ---
    const rowCount = uploadSheet.rowCount;
    for (let row = 2; row <= rowCount; row++) {
      // branchName
      if (branchNames.length > 0) {
        uploadSheet.getCell(`A${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: ['=OFFSET(Branches!$A$2,0,0,COUNTA(Branches!$A:$A)-1,1)'],
          showErrorMessage: true,
          errorTitle: 'Invalid Branch',
          error: 'Please select a valid branch',
        };
      }

      // orderDate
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

      // orderTime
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

      // deliveryDate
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

      // deliveryTime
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

      // categoryName
      const categoryNames = masterData.map((c) => c.categoryName);
      uploadSheet.getCell(`F${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [`"${categoryNames.join(',')}"`],
        showErrorMessage: true,
        errorTitle: 'Invalid Category',
        error: 'Please select a valid category',
      };

      // productName (dependent)
      const productFormula = `=OFFSET(Products!$D$2,MATCH(F${row},Products!$B$2:$B$1000,0)-1,0,COUNTIF(Products!$B$2:$B$1000,F${row}),1)`;
      uploadSheet.getCell(`G${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [productFormula],
        showErrorMessage: true,
        errorTitle: 'Invalid Product',
        error: 'Please select a valid product for the chosen category',
      };

      // totalItemQty format
      uploadSheet.getCell(`H${row}`).numFmt = '0';

      // uomName (dependent)
      const uomFormula = `=OFFSET(UOMs!$D$2,MATCH(G${row},UOMs!$B$2:$B$1000,0)-1,0,COUNTIF(UOMs!$B$2:$B$1000,G${row}),1)`;
      uploadSheet.getCell(`I${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [uomFormula],
        showErrorMessage: true,
        errorTitle: 'Invalid UOM',
        error: 'Please select a valid unit of measure for the chosen product',
      };

      // packageQty format
      uploadSheet.getCell(`J${row}`).numFmt = '0';

      // packageType
      uploadSheet.getCell(`K${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [
          '=OFFSET(PackageTypes!$A$2,0,0,COUNTA(PackageTypes!$A:$A)-1,1)',
        ],
        showErrorMessage: true,
        errorTitle: 'Invalid Package Type',
        error: 'Please select a valid package type',
      };

      // priority
      uploadSheet.getCell(`L${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: ['=OFFSET(Priorities!$A$2,0,0,COUNTA(Priorities!$A:$A)-1,1)'],
        showErrorMessage: true,
        errorTitle: 'Invalid Priority',
        error: 'Please select a valid priority',
      };
    }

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
      { header: 'categoryName', key: 'categoryName', width: 20 },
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
      // Only mark truly required fields (as per validation schema)
      if (
        [
          'name',
          'itemCode',
          'categoryName',
          'baseUom',
          'transportableVehicleCategory',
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

    // Last row index for categories (used in data validation ranges)
    const categoriesLastRow = categoriesSheet.lastRow?.number || 2;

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
      // Category Name dropdown (choose from Categories hidden sheet)
      sheet.getCell(`C${row}`).numFmt = '@';
      sheet.getCell(`C${row}`).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: [`=Categories!$B$2:$B$${categoriesLastRow}`],
        showErrorMessage: true,
        errorStyle: 'warning',
        errorTitle: 'Invalid Category',
        error: 'Please select a valid category name from the list',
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

      // Height Unit dropdown (optional)
      sheet.getCell(`K${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: ['"cm,m,ft,inch"'],
        showErrorMessage: true,
        errorTitle: 'Invalid Height Unit',
        error: 'Please select a valid height unit',
      };

      // Weight Unit dropdown (optional)
      sheet.getCell(`M${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: ['"kg,g,mg"'],
        showErrorMessage: true,
        errorTitle: 'Invalid Weight Unit',
        error: 'Please select a valid weight unit',
      };

      // Volume Unit dropdown (optional)
      sheet.getCell(`O${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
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
