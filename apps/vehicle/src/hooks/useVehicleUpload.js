import { useCallback, useState } from 'react';
import { validationSchemas } from '../validation/vehicleValidation';
import { processExcelFile } from '../utils/excelUtils';
import {
  createBulkVehicles,
  updateBulkVehicles,
} from '../services/VehicleService';

export default function useVehicleUpload({ onSnack, onSuccess } = {}) {
  const [uploadStatus, setUploadStatus] = useState(null);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [tableData, setTableData] = useState(null);
  const [editRowIdx, setEditRowIdx] = useState(null);
  const [editRowData, setEditRowData] = useState([]);

  const showSnack = useCallback(
    ({ message, severity = 'success' }) => {
      if (typeof onSnack === 'function') onSnack({ message, severity });
    },
    [onSnack]
  );

  const handleFileUpload = useCallback(
    async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;

      setUploading(true);
      setUploadStatus(null);
      setUploadMessage('');
      setPreviewData(null);
      setTableData(null);

      try {
        const { headers, dataRows } = await processExcelFile(file);

        let hasError = false;
        const failedRows = [];

        const validatedRows = dataRows.map((row, rowIndex) => {
          const rowObj = {};
          Object.keys(validationSchemas.bulkUpload.fields).forEach((key) => {
            const idx = headers.findIndex(
              (schemaKey) => schemaKey.toLowerCase() === key.toLowerCase()
            );
            rowObj[key] =
              idx !== -1 && row[idx] !== undefined && row[idx] !== null
                ? row[idx]
                : '';
          });

          const errors = {};
          try {
            validationSchemas.bulkUpload.validateSync(rowObj, {
              abortEarly: false,
            });
          } catch (err) {
            hasError = true;
            if (err.inner) {
              err.inner.forEach((e) => {
                errors[e.path] = e.message;
              });
            }
            failedRows.push({
              rowNumber: rowIndex + 2,
              data: rowObj,
              errors: { ...errors },
            });
          }

          return [...row, JSON.parse(JSON.stringify(errors))];
        });

        setPreviewData([headers, ...validatedRows]);
        setTableData([headers, ...dataRows]);

        if (hasError) {
          setUploadStatus('error');
          setUploadMessage(
            `Validation errors found in ${failedRows.length} data row(s). Please review the highlighted errors below.`
          );
          showSnack({
            message: 'File contains validation errors',
            severity: 'warning',
          });
        } else {
          setUploadStatus('success');
          setUploadMessage('Bulk upload successful! All fields are correct.');
          showSnack({
            message: 'File parsed successfully',
            severity: 'success',
          });
        }
      } catch (err) {
        console.error('Unexpected file upload error:', err);
        setUploadStatus('error');
        setUploadMessage(
          'Bulk upload failed. Please check your file and required fields.'
        );
        showSnack({
          message:
            'Bulk upload failed. Please check your file and required fields.',
          severity: 'error',
        });
        setPreviewData(null);
        setTableData(null);
      } finally {
        setUploading(false);
      }
    },
    [showSnack]
  );

  const handleEditRow = useCallback(
    (rowIdx) => {
      setEditRowIdx(rowIdx);
      setEditRowData([
        ...previewData[rowIdx + 1].slice(0, previewData[0].length),
      ]);
    },
    [previewData]
  );

  const handleSaveRow = useCallback(
    (rowIdx) => {
      if (!previewData) return;
      const headers = previewData[0];
      const rowObj = {};
      Object.keys(validationSchemas.bulkUpload.fields).forEach((key) => {
        const idx = headers.findIndex(
          (schemaKey) => schemaKey.toLowerCase() === key.toLowerCase()
        );
        rowObj[key] =
          idx !== -1 &&
          editRowData[idx] !== undefined &&
          editRowData[idx] !== null
            ? editRowData[idx]
            : '';
      });

      const errors = {};
      try {
        validationSchemas.bulkUpload.validateSync(rowObj, {
          abortEarly: false,
        });
      } catch (err) {
        if (err.inner) {
          err.inner.forEach((e) => {
            errors[e.path] = e.message;
          });
        }
      }

      const serializableErrors = JSON.parse(JSON.stringify(errors));

      const updatedPreviewData = previewData.map((row, idx) => {
        if (idx === rowIdx + 1) {
          return [...editRowData, serializableErrors];
        }
        return row;
      });

      setPreviewData(updatedPreviewData);

      const updatedTableData = tableData.map((row, idx) =>
        idx === rowIdx + 1 ? editRowData : row
      );
      setTableData(updatedTableData);

      const newFailedRows = updatedPreviewData
        .slice(1)
        .reduce((acc, row, index) => {
          const rowErrors = row[row.length - 1];
          if (rowErrors && Object.keys(rowErrors).length > 0) {
            acc.push(index + 2);
          }
          return acc;
        }, []);

      if (newFailedRows.length > 0) {
        setUploadStatus('error');
        setUploadMessage(
          `Validation errors found in ${newFailedRows.length} data row(s). Please review the highlighted errors below.`
        );
      } else {
        setUploadStatus('success');
        setUploadMessage('Bulk upload successful! All fields are correct.');
      }

      setEditRowIdx(null);
      setEditRowData([]);
    },
    [editRowData, previewData, tableData]
  );

  const handleCancelEdit = useCallback(() => {
    setEditRowIdx(null);
    setEditRowData([]);
  }, []);

  const handleDeleteRow = useCallback(
    (rowIdx) => {
      if (!previewData || !tableData) return;
      const updatedPreviewData = previewData.filter(
        (_, idx) => idx !== rowIdx + 1
      );
      setPreviewData(updatedPreviewData);

      const updatedTableData = tableData.filter((_, idx) => idx !== rowIdx + 1);
      setTableData(updatedTableData);

      const remainingRows = updatedPreviewData.slice(1);
      const failedRows = remainingRows.reduce((acc, row, index) => {
        const rowErrors = row[row.length - 1];
        if (rowErrors && Object.keys(rowErrors).length > 0) {
          acc.push(index + 2);
        }
        return acc;
      }, []);

      if (failedRows.length > 0) {
        setUploadStatus('error');
        setUploadMessage(
          `Validation errors found in ${failedRows.length} data row(s). Please review the highlighted errors below.`
        );
      } else if (remainingRows.length > 0) {
        setUploadStatus('success');
        setUploadMessage('Bulk upload successful! All fields are correct.');
      } else {
        setUploadStatus(null);
        setUploadMessage('');
      }
    },
    [previewData, tableData]
  );

  const handleSendToBackend = useCallback(async () => {
    if (!tableData || tableData.length < 2) return;
    const jsonData = tableDataToJson(tableData);

    try {
      setUploading(true);
      const updates = jsonData.filter((v) => v.id);
      const creates = jsonData.filter((v) => !v.id);

      if (updates.length > 0) {
        await updateBulkVehicles(updates);
      }
      if (creates.length > 0) {
        await createBulkVehicles(creates);
      }

      showSnack({
        message: `Successfully processed ${jsonData.length} vehicle record(s)!`,
        severity: 'success',
      });

      // reset
      setPreviewData(null);
      setTableData(null);
      setUploadStatus(null);
      setUploadMessage('');

      // optional callback for parent to refresh list or close modal
      if (typeof onSuccess === 'function') onSuccess();
    } catch (error) {
      console.error('Error processing bulk vehicles:', error);
      setUploadStatus('error');
      setUploadMessage(
        error.response?.data?.message ||
          error.message ||
          'Error saving vehicles. Please try again.'
      );
      showSnack({
        message: 'Error saving vehicles. Please try again.',
        severity: 'error',
      });
    } finally {
      setUploading(false);
    }
  }, [tableData, showSnack]);

  // Helper to convert tableData to json using header row
  const tableDataToJson = (table) => {
    if (!table || table.length < 1) return [];
    const headers = table[0];
    const rows = table.slice(1);
    return rows.map((row) => {
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = row[idx] || '';
      });
      return obj;
    });
  };

  return {
    uploadStatus,
    uploadMessage,
    uploading,
    previewData,
    tableData,
    editRowIdx,
    editRowData,
    handleFileUpload,
    handleEditRow,
    handleSaveRow,
    handleCancelEdit,
    handleDeleteRow,
    handleSendToBackend,
    setPreviewData,
    setTableData,
    setUploadStatus,
    setUploadMessage,
    setEditRowData,
  };
}
