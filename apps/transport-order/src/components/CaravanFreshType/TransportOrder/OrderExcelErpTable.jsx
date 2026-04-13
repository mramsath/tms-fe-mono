import React, { useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  TextField,
  Box,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Autocomplete,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import Tooltip from '@mui/material/Tooltip';
import { LoadingButton } from '@tms/shared';
import { Calendar } from 'primereact/calendar';

const getAllProducts = (masterData = []) => {
  const products = masterData.flatMap((cat) =>
    cat.productLiteDTOS.map((prod) => ({
      label: prod.name,
      value: prod.name,
    }))
  );
  return products.sort((a, b) => a.label.localeCompare(b.label));
};

const ERP_META_FIELDS = [
  'orderDate',
  'deliveryDate',
  'restaurantName',
  'departmentName',
  'shiftName',
];

// Field configuration for different input types
const getFieldConfig = (masterData, branchData = [], packageData = []) => ({
  branchName: {
    type: 'searchable-dropdown',
    options: branchData
      .map((branch) => ({
        label: branch.branchName,
        value: branch.branchName,
      }))
      .sort((a, b) => a.label.localeCompare(b.label)),
    label: 'Branch Name',
  },
  categoryName: {
    type: 'dropdown',
    options: masterData.map((cat) => ({
      label: cat.categoryName,
      value: cat.categoryName,
    })),
    label: 'Category Name',
  },
  productName: {
    type: 'searchable-dropdown',
    options: getAllProducts(masterData),
    label: 'Product Name',
  },
  uomName: { type: 'dropdown', options: [], label: 'UOM Name' },
  packageType: {
    type: 'dropdown',
    options:
      packageData.length > 0
        ? [
            ...new Set(
              packageData
                .map((pkg) => pkg.type)
                .filter(
                  (type) =>
                    type && typeof type === 'string' && type.trim() !== ''
                )
            ),
          ].map((type) => ({ label: type, value: type }))
        : [
            { label: 'Box', value: 'Box' },
            { label: 'Pallet', value: 'Pallet' },
            { label: 'Container', value: 'Container' },
            { label: 'Bag', value: 'Bag' },
            { label: 'Crate', value: 'Crate' },
            { label: 'Barrel', value: 'Barrel' },
            { label: 'Drum', value: 'Drum' },
            { label: 'Bundle', value: 'Bundle' },
          ],
    label: 'Package Type',
  },
  quantity: { type: 'stepper', label: 'Quantity' },
  packageQty: { type: 'stepper', label: 'Package Quantity' },
  totalItemQty: { type: 'stepper', label: 'Total Item Quantity' },
  deliveryDate: { type: 'date', label: 'Delivery Date' },
  deliveryTime: { type: 'time', label: 'Delivery Time' },
  // For legacy header support, show the same label
  deliveryDateFrom: { type: 'date', label: 'Delivery Date' },
  // Align order fields with form
  orderDate: { type: 'date', label: 'Order Date' },
  orderTime: { type: 'time', label: 'Order Time' },
});

// Helper function to get field configuration
const getFieldConfigForField = (
  fieldName,
  masterData,
  branchData = [],
  packageData = []
) => {
  const config = getFieldConfig(masterData, branchData, packageData);
  return config[fieldName] || { type: 'text', label: fieldName };
};

// Helper function to get products for a category
const getProductsForCategory = (categoryName, masterData) => {
  const category = masterData.find((cat) => cat.categoryName === categoryName);
  return category
    ? category.productLiteDTOS.map((prod) => ({
        label: prod.name,
        value: prod.name,
      }))
    : [];
};

// Helper function to get UOMs for a product
const getUOMsForProduct = (productName, masterData) => {
  for (const category of masterData) {
    const product = category.productLiteDTOS.find(
      (prod) => prod.name === productName
    );
    if (product) {
      return product.uomData.map((uom) => ({
        label: uom.uomName,
        value: uom.uomName,
      }));
    }
  }
  return [];
};

// Helper function to get display value for dropdown fields
const getDisplayValue = (value, options) => {
  if (!value && value !== false) return '';

  // Ensure value is a string before calling toLowerCase()
  const stringValue = String(value).trim();
  if (stringValue === '') return '';

  const option = options.find((opt) => {
    const optValue = String(opt.value).toLowerCase();
    const optLabel = String(opt.label).toLowerCase();
    return (
      optValue === stringValue.toLowerCase() ||
      optLabel === stringValue.toLowerCase()
    );
  });
  return option ? option.value : value;
};

// Dynamic Input Field Component
const DynamicInputField = ({
  fieldName,
  value,
  onChange,
  size = 'small',
  rowData = {},
  masterData = [],
  branchData = [],
  packageData = [],
}) => {
  const config = getFieldConfigForField(
    fieldName,
    masterData,
    branchData,
    packageData
  );

  switch (config.type) {
    case 'searchable-dropdown': {
      let options = config.options;

      // For product dropdown, always show all sorted products
      if (fieldName === 'productName') {
        options = getAllProducts(masterData);
      }

      const selectedOption =
        options.find(
          (opt) =>
            String(opt.value).toLowerCase() === String(value || '').toLowerCase()
        ) || null;

      return (
        <Autocomplete
          size={size}
          fullWidth
          options={options}
          getOptionLabel={(option) => option.label || ''}
          value={selectedOption}
          onChange={(_, newValue) => onChange(newValue ? newValue.value : '')}
          isOptionEqualToValue={(option, val) =>
            option.value === (val?.value ?? val)
          }
          renderInput={(params) => (
            <TextField
              {...params}
              placeholder={`Search ${config.label}`}
              size={size}
            />
          )}
          ListboxProps={{ style: { maxHeight: 220 } }}
          noOptionsText={`No ${config.label} found`}
        />
      );
    }

    case 'dropdown': {
      let options = config.options;

      // For UOM dropdown, filter based on selected product
      if (fieldName === 'uomName') {
        options = getUOMsForProduct(rowData['productName'] || '', masterData);
        // If product changed, clear UOM selection
        if (
          value &&
          !options.find((opt) => String(opt.value) === String(value))
        ) {
          onChange('');
        }
      }

      const displayValue = getDisplayValue(value, options);
      return (
        <FormControl size={size} fullWidth>
          <Select
            value={displayValue}
            onChange={(e) => onChange(e.target.value)}
            displayEmpty
          >
            <MenuItem value="">
              <em>Select {config.label}</em>
            </MenuItem>
            {options.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      );
    }

    case 'date':
      return (
        <Calendar
          value={value ? new Date(value) : null}
          onChange={(e) => {
            const date = e.value;
            if (!date) {
              onChange('');
              return;
            }
            const yyyy = date.getFullYear();
            const mm = String(date.getMonth() + 1).padStart(2, '0');
            const dd = String(date.getDate()).padStart(2, '0');
            onChange(`${yyyy}-${mm}-${dd}`);
          }}
          dateFormat="yy-mm-dd"
          placeholder="YYYY-MM-DD"
          showIcon
          style={{ width: '100%' }}
          inputStyle={{
            height: size === 'small' ? '32px' : '40px',
            fontSize: '0.875rem'
          }}
          minDate={new Date()}
          appendTo={document.body}
          panelStyle={{ zIndex: 9999 }}
        />
      );

    case 'time':
      return (
        <TextField
          type="time"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          size={size}
          fullWidth
          InputLabelProps={{ shrink: true }}
          inputProps={{ step: 60 }}
          placeholder="Select time"
        />
      );

    case 'stepper': {
      const numVal = Number(value) || 0;
      return (
        <Box display="flex" alignItems="center" gap={0.5}>
          <IconButton
            size="small"
            onClick={() => onChange(String(Math.max(0, numVal - 1)))}
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '4px',
              p: '2px',
            }}
          >
            <span style={{ fontSize: 16, lineHeight: 1 }}>−</span>
          </IconButton>
          <TextField
            type="number"
            value={numVal}
            onChange={(e) =>
              onChange(String(Math.max(0, Number(e.target.value) || 0)))
            }
            size="small"
            sx={{ width: 70 }}
            inputProps={{ min: 0, style: { textAlign: 'center' } }}
          />
          <IconButton
            size="small"
            onClick={() => onChange(String(numVal + 1))}
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '4px',
              p: '2px',
            }}
          >
            <span style={{ fontSize: 16, lineHeight: 1 }}>+</span>
          </IconButton>
        </Box>
      );
    }

    case 'number':
      return (
        <TextField
          type="number"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          size={size}
          fullWidth
          InputProps={{ inputProps: { min: 0 } }}
          placeholder="Enter quantity"
        />
      );

    default:
      return (
        <TextField
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          size={size}
          fullWidth
        />
      );
  }
};

const OrderExcelErpTable = ({
  previewData,
  editRowIdx,
  setEditRowData,
  editRowData,
  onCancelEdit,
  onDeleteRow,
  onEditRow,
  onSaveRow,
  onSendToBackend,
  onNextToPacking,
  showNextInsteadOfSave = false,
  masterData,
  branchData = [],
  packageData = [],
  erpMetaErrors = {},
  uploading = false,
}) => {
  // Handle cascading dropdown clearing when dependencies change
  useEffect(() => {
    if (
      editRowIdx !== null &&
      editRowData.length > 0 &&
      previewData &&
      previewData.length > 1
    ) {
      const headers = previewData[0];
      let updated = false;
      const newEditRowData = [...editRowData];

      // Check if category changed and clear product if needed

      const productIndex = headers.findIndex((h) => h === 'productName');
      const uomIndex = headers.findIndex((h) => h === 'uomName');

      // Check if product changed and clear UOM if needed
      if (productIndex !== -1 && uomIndex !== -1) {
        const productName = editRowData[productIndex];
        const uomName = editRowData[uomIndex];

        if (productName && uomName) {
          const validUOMs = getUOMsForProduct(productName, masterData);
          const isValidUOM = validUOMs.find((u) => u.value === uomName);

          if (!isValidUOM) {
            newEditRowData[uomIndex] = '';
            updated = true;
          }
        }
      }

      if (updated) {
        setEditRowData(newEditRowData);
      }
    }
  }, [editRowData, editRowIdx, previewData, setEditRowData, masterData]);

  if (!previewData || previewData.length < 2) return null;
  const headers = previewData[0];
  const visibleHeaders = headers.filter(
    (header) => !ERP_META_FIELDS.includes(header)
  );
  const rows = previewData.slice(1);

  // Check if any row has validation errors
  const hasAnyErrors = rows.some((row) => {
    const errors = row[row.length - 2];
    // Only consider it an error if errors object exists and has properties
    return (
      errors && typeof errors === 'object' && Object.keys(errors).length > 0
    );
  });
  const hasMetaErrors = erpMetaErrors && Object.keys(erpMetaErrors).length > 0;
  const hasValidationErrors = hasAnyErrors || hasMetaErrors;

  return (
    <Box>
      <TableContainer component={Paper} sx={{ maxHeight: 350 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              {visibleHeaders.map((key, idx) => (
                <TableCell key={idx}>
                  {
                    getFieldConfigForField(
                      key,
                      masterData,
                      branchData,
                      packageData
                    ).label
                  }
                </TableCell>
              ))}
              <TableCell>Actions</TableCell>
              <TableCell>Errors</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, rIdx) => {
              // Extract errors and warnings from the last two elements of the row (if they exist)
              const errors =
                row[row.length - 2] && typeof row[row.length - 2] === 'object'
                  ? row[row.length - 2]
                  : null;
              const warnings =
                row[row.length - 1] && typeof row[row.length - 1] === 'object'
                  ? row[row.length - 1]
                  : null;
              const rowValues = row.slice(0, headers.length);

              // Check if this row has any validation errors
              const hasRowErrors = errors && Object.keys(errors).length > 0;
              const hasRowWarnings =
                warnings && Object.keys(warnings).length > 0;

              // Create row data object for cascading dropdowns
              const rowData = {};
              headers.forEach((header, idx) => {
                rowData[header] = rowValues[idx];
              });

              return (
                <TableRow
                  key={rIdx}
                  sx={{
                    backgroundColor: hasRowErrors
                      ? '#fff3f3'
                      : hasRowWarnings
                      ? '#fffbf0'
                      : 'inherit',
                    '&:hover': {
                      backgroundColor: hasRowErrors
                        ? '#ffe8e8'
                        : hasRowWarnings
                        ? '#fff5e6'
                        : 'inherit',
                    },
                  }}
                >
                  {editRowIdx === rIdx
                    ? visibleHeaders.map((key, cIdx) => {
                        // Create row data object for cascading dropdowns from editRowData
                        const editRowDataObj = {};
                        headers.forEach((header, idx) => {
                          editRowDataObj[header] = editRowData[idx] || '';
                        });
                        const headerIndex = headers.findIndex((h) => h === key);

                        return (
                          <TableCell key={cIdx}>
                            <DynamicInputField
                              fieldName={key}
                              value={editRowData[headerIndex] ?? ''}
                              onChange={(newValue) => {
                                const updated = [...editRowData];
                                updated[headerIndex] = newValue;
                                setEditRowData(updated);
                              }}
                              rowData={editRowDataObj}
                              masterData={masterData}
                              branchData={branchData}
                              packageData={packageData}
                            />
                          </TableCell>
                        );
                      })
                    : visibleHeaders.map((key, cIdx) => {
                        const hasError = errors && errors[key];
                        const hasWarning = warnings && warnings[key];
                        const headerIndex = headers.findIndex((h) => h === key);
                        const cellValue = rowValues[headerIndex] ?? '';

                        // Ensure cellValue is a string to prevent React child errors
                        const safeCellValue =
                          cellValue !== null && cellValue !== undefined
                            ? String(cellValue)
                            : '';
                        const config = getFieldConfigForField(
                          key,
                          masterData,
                          branchData,
                          packageData
                        );

                        // For dropdown fields, show the label instead of value
                        let displayValue = safeCellValue || '';
                        if (config.type === 'dropdown' && safeCellValue) {
                          let options = config.options;

                          // For product dropdown, show all products
                          if (key === 'productName') {
                            options = getAllProducts(masterData);
                          }

                          // For UOM dropdown, filter based on selected product
                          if (key === 'uomName') {
                            options = getUOMsForProduct(
                              rowData['productName'] || '',
                              masterData
                            );
                          }

                          const option = options.find((opt) => {
                            const optValue = String(opt.value).toLowerCase();
                            const optLabel = String(opt.label).toLowerCase();
                            const inputValue =
                              String(safeCellValue).toLowerCase();
                            return (
                              optValue === inputValue || optLabel === inputValue
                            );
                          });
                          displayValue = option ? option.label : safeCellValue;
                        }

                        return (
                          <TableCell
                            key={cIdx}
                            sx={{
                              color: hasError
                                ? '#d32f2f'
                                : hasWarning
                                ? '#ed6c02'
                                : 'inherit',
                              fontWeight: hasError
                                ? 600
                                : hasWarning
                                ? 500
                                : 'inherit',
                              cursor:
                                hasError || hasWarning ? 'help' : 'default',
                              borderLeft: hasError
                                ? '3px solid #d32f2f'
                                : hasWarning
                                ? '3px solid #ed6c02'
                                : 'none',
                              backgroundColor: hasError
                                ? '#fff5f5'
                                : hasWarning
                                ? '#fffbf0'
                                : 'inherit',
                            }}
                          >
                            {hasError || hasWarning ? (
                              <Tooltip
                                title={
                                  hasError
                                    ? typeof errors[key] === 'string'
                                      ? errors[key]
                                      : JSON.stringify(errors[key])
                                    : typeof warnings[key] === 'string'
                                    ? warnings[key]
                                    : JSON.stringify(warnings[key])
                                }
                                arrow
                              >
                                <Box
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 0.5,
                                  }}
                                >
                                  <span
                                    style={{
                                      color: hasError ? '#d32f2f' : '#ed6c02',
                                    }}
                                  >
                                    {hasError ? '⚠' : '⚡'}
                                  </span>
                                  <span>{displayValue || ''}</span>
                                </Box>
                              </Tooltip>
                            ) : (
                              displayValue || ''
                            )}
                          </TableCell>
                        );
                      })}
                  <TableCell>
                    <Box display="flex" gap={1} alignItems="center">
                      {editRowIdx === rIdx ? (
                        <>
                          <IconButton
                            color="primary"
                            onClick={() => onSaveRow(rIdx)}
                            size="small"
                          >
                            <SaveIcon />
                          </IconButton>
                          <IconButton
                            color="secondary"
                            onClick={onCancelEdit}
                            size="small"
                          >
                            <CancelIcon />
                          </IconButton>
                        </>
                      ) : (
                        <>
                          <IconButton
                            color="primary"
                            onClick={() => onEditRow(rIdx)}
                            size="small"
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            color="error"
                            onClick={() => onDeleteRow(rIdx)}
                            size="small"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    {hasRowErrors || hasRowWarnings ? (
                      <Box sx={{ maxWidth: 200 }}>
                        {/* Show Errors */}
                        {hasRowErrors &&
                          Object.entries(errors).map(
                            ([fieldName, errorMessage], i) => (
                              <Box
                                key={`error-${i}`}
                                sx={{
                                  color: '#d32f2f',
                                  fontSize: 11,
                                  mb: 0.5,
                                  p: 0.5,
                                  backgroundColor: '#fff5f5',
                                  borderRadius: 1,
                                  border: '1px solid #ffcdd2',
                                }}
                              >
                                <strong>{fieldName}:</strong>{' '}
                                {typeof errorMessage === 'string'
                                  ? errorMessage
                                  : JSON.stringify(errorMessage)}
                              </Box>
                            )
                          )}
                        {/* Show Warnings */}
                        {hasRowWarnings &&
                          Object.entries(warnings).map(
                            ([fieldName, warningMessage], i) => (
                              <Box
                                key={`warning-${i}`}
                                sx={{
                                  color: '#ed6c02',
                                  fontSize: 11,
                                  mb: 0.5,
                                  p: 0.5,
                                  backgroundColor: '#fffbf0',
                                  borderRadius: 1,
                                  border: '1px solid #ffb74d',
                                }}
                              >
                                <strong>{fieldName}:</strong>{' '}
                                {typeof warningMessage === 'string'
                                  ? warningMessage
                                  : JSON.stringify(warningMessage)}
                              </Box>
                            )
                          )}
                      </Box>
                    ) : (
                      <Box
                        sx={{
                          color: 'green',
                          fontSize: 11,
                          fontStyle: 'italic',
                        }}
                      >
                        ✓ Valid
                      </Box>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <Box
        mt={2}
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >
        {hasValidationErrors && (
          <Typography
            variant="body2"
            color="error"
            sx={{ fontStyle: 'italic' }}
          >
            {hasAnyErrors
              ? 'Please fix all validation errors before saving. Warnings can be ignored.'
              : 'Please fix metadata validation errors before saving.'}
          </Typography>
        )}
        <LoadingButton
          variant="contained"
          color={hasValidationErrors ? 'error' : 'success'}
          onClick={
            showNextInsteadOfSave && onNextToPacking
              ? onNextToPacking
              : onSendToBackend
          }
          disabled={
            previewData.length < 2 || hasValidationErrors || editRowIdx !== null
          }
          loading={uploading}
          loadingText={showNextInsteadOfSave ? 'Loading...' : 'Saving...'}
          sx={{ ml: 'auto' }}
        >
          {editRowIdx !== null
            ? 'Save Row First'
            : hasValidationErrors
            ? 'Fix Errors First'
            : showNextInsteadOfSave && onNextToPacking
            ? 'Next'
            : 'Save All'}
        </LoadingButton>
      </Box>
    </Box>
  );
};

export default OrderExcelErpTable;
