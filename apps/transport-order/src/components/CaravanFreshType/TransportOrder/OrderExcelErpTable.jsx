import React, {
  useEffect,
  useMemo,
  useCallback,
  useRef,
  useState,
} from 'react';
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
  Tabs,
  Tab,
  Chip,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import Tooltip from '@mui/material/Tooltip';
import { LoadingButton } from '@tms/shared';
import ErpUploadProgressBanner from '../../common/ErpUploadProgressBanner';
import { Calendar } from 'primereact/calendar';
import {
  countErpPreviewRows,
  erpPreviewRowHasErrors,
} from '../../../utils/transportOrderUtils';

const ROW_FILTER = {
  ALL: 'all',
  ERRORS: 'errors',
  VALID: 'valid',
};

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

/** Hidden from ERP preview table — branch is derived from matrix column headers */
const HIDDEN_ERP_TABLE_COLUMNS = ['departmentName'];

// Field configuration for different input types — memoized outside component
const buildFieldConfig = (masterData, branchData = [], packageData = []) => ({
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
const getFieldConfigForField = (fieldName, fieldConfigCache) => {
  return fieldConfigCache[fieldName] || { type: 'text', label: fieldName };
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

// ✅ Memoized Dynamic Input Field Component
const DynamicInputField = React.memo(
  ({
    fieldName,
    value,
    onChange,
    size = 'small',
    rowData = {},
    masterData = [],
    branchData = [],
    packageData = [],
    fieldConfigCache,
  }) => {
    const config = fieldConfigCache
      ? getFieldConfigForField(fieldName, fieldConfigCache)
      : { type: 'text', label: fieldName };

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
              String(opt.value).toLowerCase() ===
              String(value || '').toLowerCase()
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
              fontSize: '0.875rem',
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
  }
);

// ✅ Memoized read-only cell
const ReadOnlyCell = React.memo(
  ({
    cellValue,
    fieldName,
    errors,
    warnings,
    fieldConfigCache,
    masterData,
    branchData,
    packageData,
    rowData,
  }) => {
    const hasError = errors && errors[fieldName];
    const hasWarning = warnings && warnings[fieldName];
    const config = getFieldConfigForField(fieldName, fieldConfigCache);

    // Ensure cellValue is a string to prevent React child errors
    const safeCellValue =
      cellValue !== null && cellValue !== undefined ? String(cellValue) : '';

    // For dropdown fields, show the label instead of value
    let displayValue = safeCellValue || '';
    if (config.type === 'dropdown' && safeCellValue) {
      let options = config.options;

      // For product dropdown, show all products
      if (fieldName === 'productName') {
        options = getAllProducts(masterData);
      }

      // For UOM dropdown, filter based on selected product
      if (fieldName === 'uomName') {
        options = getUOMsForProduct(rowData['productName'] || '', masterData);
      }

      const option = options.find((opt) => {
        const optValue = String(opt.value).toLowerCase();
        const optLabel = String(opt.label).toLowerCase();
        const inputValue = String(safeCellValue).toLowerCase();
        return optValue === inputValue || optLabel === inputValue;
      });
      displayValue = option ? option.label : safeCellValue;
    }

    return (
      <TableCell
        sx={{
          color: hasError ? '#d32f2f' : hasWarning ? '#ed6c02' : 'inherit',
          fontWeight: hasError ? 600 : hasWarning ? 500 : 'inherit',
          cursor: hasError || hasWarning ? 'help' : 'default',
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
                ? typeof errors[fieldName] === 'string'
                  ? errors[fieldName]
                  : JSON.stringify(errors[fieldName])
                : typeof warnings[fieldName] === 'string'
                ? warnings[fieldName]
                : JSON.stringify(warnings[fieldName])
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
  }
);

// ✅ Memoized table row component
const MemoizedRow = React.memo(
  ({
    row,
    rIdx,
    headers,
    visibleHeaders,
    editRowIdx,
    editRowData,
    setEditRowData,
    onEditRow,
    onDeleteRow,
    onSaveRow,
    onCancelEdit,
    masterData,
    branchData,
    packageData,
    fieldConfigCache,
  }) => {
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
    const hasRowWarnings = warnings && Object.keys(warnings).length > 0;

    // Create row data object for cascading dropdowns
    const rowData = useMemo(() => {
      const data = {};
      headers.forEach((header, idx) => {
        data[header] = rowValues[idx];
      });
      return data;
    }, [headers, rowValues]);

    const isEditing = editRowIdx === rIdx;

    return (
      <TableRow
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
        {isEditing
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
                    fieldConfigCache={fieldConfigCache}
                  />
                </TableCell>
              );
            })
          : visibleHeaders.map((key, cIdx) => {
              const headerIndex = headers.findIndex((h) => h === key);
              const cellValue = rowValues[headerIndex] ?? '';

              return (
                <ReadOnlyCell
                  key={cIdx}
                  cellValue={cellValue}
                  fieldName={key}
                  errors={errors}
                  warnings={warnings}
                  fieldConfigCache={fieldConfigCache}
                  masterData={masterData}
                  branchData={branchData}
                  packageData={packageData}
                  rowData={rowData}
                />
              );
            })}
        <TableCell>
          <Box display="flex" gap={1} alignItems="center">
            {isEditing ? (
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
                Object.entries(errors).map(([fieldName, errorMessage], i) => (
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
                ))}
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
  }
);

// ✅ Virtualized row rendering — only renders visible rows + buffer
const VISIBLE_ROWS = 15;
const ROW_HEIGHT = 48; // approximate px per row
const BUFFER_ROWS = 5;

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
  uploadProgressMessage = '',
  uploadBatchIndex = 0,
  uploadBatchTotal = 0,
  hideFooterActions = false,
}) => {
  // ✅ Memoize field config so it's not rebuilt on every render
  const fieldConfigCache = useMemo(
    () => buildFieldConfig(masterData, branchData, packageData),
    [masterData, branchData, packageData]
  );

  // ✅ Virtualization state
  const containerRef = useRef(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [rowFilter, setRowFilter] = useState(ROW_FILTER.ALL);
  const prevPreviewRowCountRef = useRef(0);

  const handleScroll = useCallback((e) => {
    setScrollTop(e.target.scrollTop);
  }, []);

  // Default to Errors tab when a new file is imported with validation issues
  useEffect(() => {
    const rowCount = previewData?.length ?? 0;
    if (rowCount < 2) {
      prevPreviewRowCountRef.current = 0;
      return;
    }
    if (prevPreviewRowCountRef.current < 2) {
      const { errors } = countErpPreviewRows(previewData);
      setRowFilter(errors > 0 ? ROW_FILTER.ERRORS : ROW_FILTER.ALL);
    }
    prevPreviewRowCountRef.current = rowCount;
  }, [previewData]);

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

  // ✅ All hooks MUST be called before any early return (React rules of hooks)
  const headers = previewData && previewData.length >= 2 ? previewData[0] : [];
  const rows =
    previewData && previewData.length >= 2 ? previewData.slice(1) : [];

  const rowCounts = useMemo(
    () => countErpPreviewRows(previewData),
    [previewData]
  );

  useEffect(() => {
    if (
      rowFilter === ROW_FILTER.ERRORS &&
      rowCounts.errors === 0 &&
      rowCounts.valid > 0
    ) {
      setRowFilter(ROW_FILTER.VALID);
    }
  }, [rowCounts.errors, rowCounts.valid, rowFilter]);

  const indexedRows = useMemo(
    () => rows.map((row, originalIdx) => ({ row, originalIdx })),
    [rows]
  );

  const filteredIndexedRows = useMemo(() => {
    let result = indexedRows;
    if (rowFilter === ROW_FILTER.ERRORS) {
      result = indexedRows.filter(({ row }) => erpPreviewRowHasErrors(row));
    } else if (rowFilter === ROW_FILTER.VALID) {
      result = indexedRows.filter(({ row }) => !erpPreviewRowHasErrors(row));
    }

    if (
      editRowIdx !== null &&
      !result.some(({ originalIdx }) => originalIdx === editRowIdx)
    ) {
      const editingRow = indexedRows.find(
        ({ originalIdx }) => originalIdx === editRowIdx
      );
      if (editingRow) {
        result = [editingRow, ...result];
      }
    }

    return result;
  }, [indexedRows, rowFilter, editRowIdx]);

  const visibleHeaders = useMemo(
    () =>
      headers.filter(
        (header) =>
          !ERP_META_FIELDS.includes(header) &&
          !HIDDEN_ERP_TABLE_COLUMNS.includes(header)
      ),
    [headers]
  );

  const hasAnyErrors = rowCounts.errors > 0;

  const headerLabels = useMemo(
    () =>
      visibleHeaders.map(
        (key) => getFieldConfigForField(key, fieldConfigCache).label
      ),
    [visibleHeaders, fieldConfigCache]
  );

  // Early return AFTER all hooks
  if (!previewData || previewData.length < 2) return null;

  const hasMetaErrors = erpMetaErrors && Object.keys(erpMetaErrors).length > 0;
  const hasValidationErrors = hasAnyErrors || hasMetaErrors;

  // ✅ Virtualization: compute visible range
  const totalRows = filteredIndexedRows.length;
  const useVirtualization = totalRows > VISIBLE_ROWS * 2; // Only virtualize if many rows

  let startIdx = 0;
  let endIdx = totalRows;
  let topPadding = 0;
  let bottomPadding = 0;

  if (useVirtualization) {
    startIdx = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER_ROWS);
    endIdx = Math.min(totalRows, startIdx + VISIBLE_ROWS + BUFFER_ROWS * 2);

    // Always include the editing row in the visible range
    if (editRowIdx !== null) {
      const editingVisibleIdx = filteredIndexedRows.findIndex(
        ({ originalIdx }) => originalIdx === editRowIdx
      );
      if (editingVisibleIdx !== -1) {
        startIdx = Math.min(startIdx, editingVisibleIdx);
        endIdx = Math.max(endIdx, editingVisibleIdx + 1);
      }
    }

    topPadding = startIdx * ROW_HEIGHT;
    bottomPadding = Math.max(0, (totalRows - endIdx) * ROW_HEIGHT);
  }

  const visibleRows = useVirtualization
    ? filteredIndexedRows.slice(startIdx, endIdx)
    : filteredIndexedRows;

  return (
    <Box>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={1}
        mb={1}
      >
        <Tabs
          value={rowFilter}
          onChange={(_, value) => setRowFilter(value)}
          sx={{ minHeight: 36 }}
        >
          <Tab
            value={ROW_FILTER.ALL}
            label={`All (${rowCounts.total})`}
            sx={{ minHeight: 36, py: 0.5, textTransform: 'none' }}
          />
          <Tab
            value={ROW_FILTER.ERRORS}
            label={
              <Box display="flex" alignItems="center" gap={0.75}>
                Errors
                <Chip
                  label={rowCounts.errors}
                  size="small"
                  color={rowCounts.errors > 0 ? 'error' : 'default'}
                  sx={{ height: 20, fontSize: '0.75rem' }}
                />
              </Box>
            }
            sx={{ minHeight: 36, py: 0.5, textTransform: 'none' }}
          />
          <Tab
            value={ROW_FILTER.VALID}
            label={
              <Box display="flex" alignItems="center" gap={0.75}>
                Valid
                <Chip
                  label={rowCounts.valid}
                  size="small"
                  color={rowCounts.valid > 0 ? 'success' : 'default'}
                  sx={{ height: 20, fontSize: '0.75rem' }}
                />
              </Box>
            }
            sx={{ minHeight: 36, py: 0.5, textTransform: 'none' }}
          />
        </Tabs>
        {rowFilter === ROW_FILTER.ERRORS && rowCounts.errors > 0 && (
          <Typography variant="caption" color="text.secondary">
            Invalid rows are listed first. Delete them to import the rest.
          </Typography>
        )}
      </Box>
      <TableContainer
        component={Paper}
        sx={{ maxHeight: 200 }}
        ref={containerRef}
        onScroll={useVirtualization ? handleScroll : undefined}
      >
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              {headerLabels.map((label, idx) => (
                <TableCell key={idx}>{label}</TableCell>
              ))}
              <TableCell>Actions</TableCell>
              <TableCell>Errors</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {/* Top spacer for virtualization */}
            {useVirtualization && topPadding > 0 && visibleRows.length > 0 && (
              <TableRow>
                <TableCell
                  colSpan={visibleHeaders.length + 2}
                  sx={{ height: topPadding, p: 0, border: 'none' }}
                />
              </TableRow>
            )}
            {visibleRows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={visibleHeaders.length + 2}
                  align="center"
                  sx={{ py: 3 }}
                >
                  <Typography variant="body2" color="text.secondary">
                    {rowFilter === ROW_FILTER.ERRORS
                      ? 'No invalid rows. Switch to Valid to continue.'
                      : rowFilter === ROW_FILTER.VALID
                      ? 'No valid rows yet. Fix or delete invalid rows first.'
                      : 'No rows to display.'}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              visibleRows.map(({ row, originalIdx }) => {
                const rIdx = originalIdx;
                return (
                  <MemoizedRow
                    key={rIdx}
                    row={row}
                    rIdx={rIdx}
                    headers={headers}
                    visibleHeaders={visibleHeaders}
                    editRowIdx={editRowIdx}
                    editRowData={editRowData}
                    setEditRowData={setEditRowData}
                    onEditRow={onEditRow}
                    onDeleteRow={onDeleteRow}
                    onSaveRow={onSaveRow}
                    onCancelEdit={onCancelEdit}
                    masterData={masterData}
                    branchData={branchData}
                    packageData={packageData}
                    fieldConfigCache={fieldConfigCache}
                  />
                );
              })
            )}
            {/* Bottom spacer for virtualization */}
            {useVirtualization && bottomPadding > 0 && visibleRows.length > 0 && (
              <TableRow>
                <TableCell
                  colSpan={visibleHeaders.length + 2}
                  sx={{ height: bottomPadding, p: 0, border: 'none' }}
                />
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <Box mt={2} display="flex" flexDirection="column" gap={1}>
        <ErpUploadProgressBanner
          uploading={uploading}
          message={uploadProgressMessage}
          batchIndex={uploadBatchIndex}
          batchTotal={uploadBatchTotal}
        />
      {!hideFooterActions && (
      <Box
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
          loadingText={
            uploading && uploadProgressMessage
              ? uploadProgressMessage
              : showNextInsteadOfSave
              ? 'Loading…'
              : 'Saving…'
          }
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
      )}
      {hideFooterActions && hasValidationErrors && (
        <Typography variant="body2" color="error" sx={{ fontStyle: 'italic' }}>
          {hasAnyErrors
            ? 'Please fix all validation errors before saving. Warnings can be ignored.'
            : 'Please fix metadata validation errors before saving.'}
        </Typography>
      )}
      </Box>
    </Box>
  );
};

export default OrderExcelErpTable;
