import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

/**
 * Export data to Excel file with the same structure as import templates
 * @param {Array} data - Array of objects to export
 * @param {Array} headers - Array of header names (column keys)
 * @param {string} filename - Name of the exported file
 * @param {string} sheetName - Name of the worksheet
 */
export const exportToExcel = (data, headers, filename, sheetName = 'Data', options = {}) => {
  try {
    // Create workbook and worksheet
    const workbook = XLSX.utils.book_new();
    
    // Convert data to array format with headers
    const exportData = [
      headers, // First row is headers
      ...data.map(item => 
        headers.map(header => item[header] || '')
      )
    ];
    
    // Create worksheet from array
    const worksheet = XLSX.utils.aoa_to_sheet(exportData);
    
    // Options
    const { requiredFields = [], columnWidths } = options;

    // Style the header row (match template colors: red for required, blue for optional)
    const requiredHeaderStyle = {
      font: { bold: true, color: { rgb: 'FFFFFF' } },
      fill: { type: 'pattern', pattern: 'solid', fgColor: { rgb: 'FF0000' } },
      alignment: { horizontal: 'center' }
    };
    const optionalHeaderStyle = {
      font: { bold: true, color: { rgb: 'FFFFFF' } },
      fill: { type: 'pattern', pattern: 'solid', fgColor: { rgb: '4472C4' } },
      alignment: { horizontal: 'center' }
    };
    
    // Apply header styling
    headers.forEach((header, index) => {
      const cellRef = XLSX.utils.encode_cell({ r: 0, c: index });
      if (!worksheet[cellRef]) {
        worksheet[cellRef] = { v: headers[index] };
      }
      const isRequired = requiredFields.map(String).map(s => s.toLowerCase()).includes(String(header).toLowerCase());
      worksheet[cellRef].s = isRequired ? requiredHeaderStyle : optionalHeaderStyle;
    });

    // Optional column widths
    if (Array.isArray(columnWidths) && columnWidths.length > 0) {
      worksheet['!cols'] = headers.map((_, i) => ({ wch: columnWidths[i] || 20 }));
    } else {
      // Set a sensible default width
      worksheet['!cols'] = headers.map(() => ({ wch: 20 }));
    }
    
    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    
    // Generate file and download
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
    
    return true;
  } catch (error) {
    console.error('Error exporting to Excel:', error);
    throw error;
  }
};

/**
 * Export data to CSV file
 * @param {Array} data - Array of objects to export
 * @param {Array} headers - Array of header names (column keys)
 * @param {string} filename - Name of the exported file
 */
export const exportToCSV = (data, headers, filename) => {
  try {
    // Create CSV content
    const csvContent = [
      headers.join(','), // Header row
      ...data.map(item => 
        headers.map(header => {
          const value = item[header] || '';
          // Escape commas and quotes in CSV
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value;
        }).join(',')
      )
    ].join('\n');
    
    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
    
    return true;
  } catch (error) {
    console.error('Error exporting to CSV:', error);
    throw error;
  }
};

/**
 * Format data for export by mapping API fields to export headers
 * @param {Array} data - Raw data from API
 * @param {Object} fieldMapping - Mapping of API fields to export headers
 * @returns {Array} Formatted data ready for export
 */
export const formatDataForExport = (data, fieldMapping) => {
  return data.map(item => {
    const formattedItem = {};
    Object.keys(fieldMapping).forEach(exportKey => {
      const apiKey = fieldMapping[exportKey];
      let value = item[apiKey];
      
      // Handle special formatting
      if (value !== undefined && value !== null) {
        // Format dates
        if (apiKey.includes('Date') || apiKey.includes('date')) {
          value = new Date(value).toISOString().split('T')[0];
        }
        
        // Format boolean values
        if (typeof value === 'boolean') {
          value = value ? 'true' : 'false';
        }
        
        // Format arrays
        if (Array.isArray(value)) {
          value = value.join(', ');
        }
      }
      
      formattedItem[exportKey] = value || '';
    });
    return formattedItem;
  });
};
