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
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import Tooltip from '@mui/material/Tooltip';

// Hardcoded data for categories, products, and UOMs (same as in TransportOrderAllTabsV2.jsx)
const hardcodedData = {
  categories: [
    {
      categoryId: 1,
      categoryName: "Beverages",
      products: [
        {
          productId: 101,
          productName: "Coca Cola",
          uoms: [
            { uomId: 1, uomName: "Bottle (500ml)" },
            { uomId: 2, uomName: "Can (330ml)" },
            { uomId: 3, uomName: "Pack (6 x 330ml)" }
          ]
        },
        {
          productId: 102,
          productName: "Orange Juice",
          uoms: [
            { uomId: 1, uomName: "Bottle (1L)" },
            { uomId: 4, uomName: "Carton (250ml)" }
          ]
        },
        {
          productId: 103,
          productName: "Green Tea",
          uoms: [
            { uomId: 5, uomName: "Box (25 Bags)" },
            { uomId: 6, uomName: "Box (100 Bags)" }
          ]
        }
      ]
    },
    {
      categoryId: 2,
      categoryName: "Snacks",
      products: [
        {
          productId: 201,
          productName: "Potato Chips",
          uoms: [
            { uomId: 7, uomName: "Pack (50g)" },
            { uomId: 8, uomName: "Pack (100g)" }
          ]
        },
        {
          productId: 202,
          productName: "Chocolate Bar",
          uoms: [
            { uomId: 9, uomName: "Piece (40g)" },
            { uomId: 10, uomName: "Box (12 x 40g)" }
          ]
        }
      ]
    },
    {
      categoryId: 3,
      categoryName: "Dairy Products",
      products: [
        {
          productId: 301,
          productName: "Milk",
          uoms: [
            { uomId: 1, uomName: "Bottle (500ml)" },
            { uomId: 11, uomName: "Carton (1L)" }
          ]
        },
        {
          productId: 302,
          productName: "Cheese",
          uoms: [
            { uomId: 12, uomName: "Pack (200g)" },
            { uomId: 13, uomName: "Pack (500g)" }
          ]
        }
      ]
    },
    {
      categoryId: 4,
      categoryName: "Bakery",
      products: [
        {
          productId: 401,
          productName: "Bread",
          uoms: [
            { uomId: 14, uomName: "Loaf (400g)" },
            { uomId: 15, uomName: "Loaf (800g)" }
          ]
        },
        {
          productId: 402,
          productName: "Croissant",
          uoms: [
            { uomId: 16, uomName: "Piece" },
            { uomId: 17, uomName: "Pack (6 Pieces)" }
          ]
        }
      ]
    }
  ]
};

// Field configuration mapping
const fieldConfig = {
  'branchName': { type: 'text', label: 'Branch Name' },
  'categoryName': { type: 'dropdown', options: hardcodedData.categories.map(cat => ({ label: cat.categoryName, value: cat.categoryName })), label: 'Category Name' },
  'productName': { type: 'dropdown', options: [], label: 'Product Name' }, // Will be populated dynamically
  'uomName': { type: 'dropdown', options: [], label: 'Unit of Measure' }, // Will be populated dynamically
  'packageQty': { type: 'number', label: 'Package Quantity' },
  'totalItemQty': { type: 'number', label: 'Total Item Quantity' },
  'deliveryDateFrom': { type: 'date', label: 'Delivery Date From' },
  'deliveryDateTo': { type: 'date', label: 'Delivery Date To' },
};

// Helper function to get field configuration
const getFieldConfig = (fieldName) => {
  return fieldConfig[fieldName] || { type: 'text', label: fieldName };
};

// Helper function to get products for a category
const getProductsForCategory = (categoryName) => {
  const category = hardcodedData.categories.find(cat => cat.categoryName === categoryName);
  return category ? category.products.map(prod => ({ label: prod.productName, value: prod.productName })) : [];
};

// Helper function to get UOMs for a product
const getUOMsForProduct = (productName) => {
  for (const category of hardcodedData.categories) {
    const product = category.products.find(prod => prod.productName === productName);
    if (product) {
      return product.uoms.map(uom => ({ label: uom.uomName, value: uom.uomName }));
    }
  }
  return [];
};

// Helper function to get display value for dropdown fields
const getDisplayValue = (value, options) => {
  if (!value) return '';
  const option = options.find(opt => 
    opt.value.toLowerCase() === value.toLowerCase() || 
    opt.label.toLowerCase() === value.toLowerCase()
  );
  return option ? option.value : value;
};

// Dynamic Input Field Component
const DynamicInputField = ({ fieldName, value, onChange, size = 'small', rowData = {} }) => {
  const config = getFieldConfig(fieldName);
  
  switch (config.type) {
    case 'dropdown': {
      let options = config.options;
      
      // For product dropdown, filter based on selected category
      if (fieldName === 'productName') {
        options = getProductsForCategory(rowData['categoryName'] || '');
        // If category changed, clear product selection
        if (value && !options.find(opt => opt.value === value)) {
          onChange('');
        }
      }
      
      // For UOM dropdown, filter based on selected product
      if (fieldName === 'uomName') {
        options = getUOMsForProduct(rowData['productName'] || '');
        // If product changed, clear UOM selection
        if (value && !options.find(opt => opt.value === value)) {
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
        <TextField
          type="date"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          size={size}
          fullWidth
          InputLabelProps={{ shrink: true }}
        />
      );
    
    case 'number':
      return (
        <TextField
          type="number"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          size={size}
          fullWidth
          inputProps={{ min: 1 }}
        />
      );
    
    default:
      return (
        <TextField
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          size={size}
          fullWidth
        />
      );
  }
};

const OrderExcelTable = ({
  previewData,
  editRowIdx,
  setEditRowData,
  editRowData,
  onCancelEdit,
  onDeleteRow,
  onEditRow,
  onSaveRow,
  onSendToBackend,
}) => {
  // Handle cascading dropdown clearing when dependencies change
  useEffect(() => {
    if (editRowIdx !== null && editRowData.length > 0 && previewData && previewData.length > 1) {
      const headers = previewData[0];
      let updated = false;
      const newEditRowData = [...editRowData];
      
      // Check if category changed and clear product if needed
      const categoryIndex = headers.findIndex(h => h === 'categoryName');
      const productIndex = headers.findIndex(h => h === 'productName');
      const uomIndex = headers.findIndex(h => h === 'uomName');
      
      if (categoryIndex !== -1 && productIndex !== -1) {
        const categoryName = editRowData[categoryIndex];
        const productName = editRowData[productIndex];
        
        if (categoryName && productName) {
          const validProducts = getProductsForCategory(categoryName);
          const isValidProduct = validProducts.find(p => p.value === productName);
          
          if (!isValidProduct) {
            newEditRowData[productIndex] = '';
            newEditRowData[uomIndex] = ''; // Also clear UOM
            updated = true;
          }
        }
      }
      
      // Check if product changed and clear UOM if needed
      if (productIndex !== -1 && uomIndex !== -1) {
        const productName = editRowData[productIndex];
        const uomName = editRowData[uomIndex];
        
        if (productName && uomName) {
          const validUOMs = getUOMsForProduct(productName);
          const isValidUOM = validUOMs.find(u => u.value === uomName);
          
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
  }, [editRowData, editRowIdx, previewData, setEditRowData]);

  if (!previewData || previewData.length < 2) return null;
  const headers = previewData[0];
  const rows = previewData.slice(1);

  // Check if any row has validation errors
  const hasAnyErrors = rows.some((row) => {
    const errors = row[row.length - 2];
    // Only consider it an error if errors object exists and has properties
    return errors && typeof errors === 'object' && Object.keys(errors).length > 0;
  });

  return (
    <Box mt={3}>
      <Typography variant="subtitle2" mb={1}>
        Preview & Edit:
      </Typography>
      
      <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              {headers.map((key, idx) => (
                <TableCell key={idx}>{getFieldConfig(key).label}</TableCell>
              ))}
              <TableCell>Actions</TableCell>
              <TableCell>Errors</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, rIdx) => {
              // Extract errors and warnings from the last two elements of the row (if they exist)
              const errors = row[row.length - 2] && typeof row[row.length - 2] === 'object' ? row[row.length - 2] : null;
              const warnings = row[row.length - 1] && typeof row[row.length - 1] === 'object' ? row[row.length - 1] : null;
              const rowValues = row.slice(0, headers.length);

              // Check if this row has any validation errors
              const hasRowErrors = errors && Object.keys(errors).length > 0;
              const hasRowWarnings = warnings && Object.keys(warnings).length > 0;

              // Create row data object for cascading dropdowns
              const rowData = {};
              headers.forEach((header, idx) => {
                rowData[header] = rowValues[idx];
              });

              return (
                <TableRow 
                  key={rIdx}
                  sx={{
                    backgroundColor: hasRowErrors ? '#fff3f3' : hasRowWarnings ? '#fffbf0' : 'inherit',
                    '&:hover': {
                      backgroundColor: hasRowErrors ? '#ffe8e8' : hasRowWarnings ? '#fff5e6' : 'inherit',
                    }
                  }}
                >
                  {editRowIdx === rIdx
                    ? headers.map((key, cIdx) => {
                        // Create row data object for cascading dropdowns from editRowData
                        const editRowDataObj = {};
                        headers.forEach((header, idx) => {
                          editRowDataObj[header] = editRowData[idx] || '';
                        });
                        
                        return (
                          <TableCell key={cIdx}>
                            <DynamicInputField
                              fieldName={key}
                              value={editRowData[cIdx] ?? ''}
                              onChange={(newValue) => {
                                const updated = [...editRowData];
                                updated[cIdx] = newValue;
                                setEditRowData(updated);
                              }}
                              rowData={editRowDataObj}
                            />
                          </TableCell>
                        );
                      })
                                          : headers.map((key, cIdx) => {
                        const hasError = errors && errors[key];
                        const hasWarning = warnings && warnings[key];
                        const cellValue = rowValues[cIdx] ?? '';
                        
                        // Ensure cellValue is a string to prevent React child errors
                        const safeCellValue = typeof cellValue === 'string' ? cellValue : String(cellValue || '');
                        const config = getFieldConfig(key);
                        
                        // For dropdown fields, show the label instead of value
                        let displayValue = safeCellValue || '';
                        if (config.type === 'dropdown' && safeCellValue) {
                          let options = config.options;
                          
                          // For product dropdown, filter based on selected category
                          if (key === 'productName') {
                            options = getProductsForCategory(rowData['categoryName'] || '');
                          }
                          
                          // For UOM dropdown, filter based on selected product
                          if (key === 'uomName') {
                            options = getUOMsForProduct(rowData['productName'] || '');
                          }
                          
                          const option = options.find(opt => 
                            opt.value.toLowerCase() === safeCellValue.toLowerCase() || 
                            opt.label.toLowerCase() === safeCellValue.toLowerCase()
                          );
                          displayValue = option ? option.label : safeCellValue;
                        }
                        
                        return (
                          <TableCell
                            key={cIdx}
                            sx={{
                              color: hasError ? '#d32f2f' : hasWarning ? '#ed6c02' : 'inherit',
                              fontWeight: hasError ? 600 : hasWarning ? 500 : 'inherit',
                              cursor: (hasError || hasWarning) ? 'help' : 'default',
                              borderLeft: hasError ? '3px solid #d32f2f' : hasWarning ? '3px solid #ed6c02' : 'none',
                              backgroundColor: hasError ? '#fff5f5' : hasWarning ? '#fffbf0' : 'inherit',
                            }}
                          >
                            {(hasError || hasWarning) ? (
                              <Tooltip 
                                title={
                                  hasError 
                                    ? (typeof errors[key] === 'string' ? errors[key] : JSON.stringify(errors[key]))
                                    : (typeof warnings[key] === 'string' ? warnings[key] : JSON.stringify(warnings[key]))
                                } 
                                arrow
                              >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  <span style={{ color: hasError ? '#d32f2f' : '#ed6c02' }}>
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
                    {(hasRowErrors || hasRowWarnings) ? (
                      <Box sx={{ maxWidth: 200 }}>
                        {/* Show Errors */}
                        {hasRowErrors && Object.entries(errors).map(([fieldName, errorMessage], i) => (
                          <Box 
                            key={`error-${i}`} 
                            sx={{ 
                              color: '#d32f2f', 
                              fontSize: 11, 
                              mb: 0.5,
                              p: 0.5,
                              backgroundColor: '#fff5f5',
                              borderRadius: 1,
                              border: '1px solid #ffcdd2'
                            }}
                          >
                            <strong>{fieldName}:</strong> {typeof errorMessage === 'string' ? errorMessage : JSON.stringify(errorMessage)}
                          </Box>
                        ))}
                        {/* Show Warnings */}
                        {hasRowWarnings && Object.entries(warnings).map(([fieldName, warningMessage], i) => (
                          <Box 
                            key={`warning-${i}`} 
                            sx={{ 
                              color: '#ed6c02', 
                              fontSize: 11, 
                              mb: 0.5,
                              p: 0.5,
                              backgroundColor: '#fffbf0',
                              borderRadius: 1,
                              border: '1px solid #ffb74d'
                            }}
                          >
                            <strong>{fieldName}:</strong> {typeof warningMessage === 'string' ? warningMessage : JSON.stringify(warningMessage)}
                          </Box>
                        ))}
                      </Box>
                    ) : (
                      <Box sx={{ color: 'green', fontSize: 11, fontStyle: 'italic' }}>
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
      <Box mt={2} display="flex" justifyContent="space-between" alignItems="center">
        {hasAnyErrors && (
          <Typography variant="body2" color="error" sx={{ fontStyle: 'italic' }}>
            Please fix all validation errors before saving. Warnings can be ignored.
          </Typography>
        )}
        <Button
          variant="contained"
          color={hasAnyErrors ? "error" : "success"}
          onClick={onSendToBackend}
          disabled={previewData.length < 2 || hasAnyErrors}
          sx={{ ml: 'auto' }}
        >
          {hasAnyErrors ? 'Fix Errors First' : 'Save All'}
        </Button>
      </Box>
    </Box>
  );
};

export default OrderExcelTable;
