import { useState } from 'react';
import {
  createBulkDrivers,
  updateBulkDrivers,
} from '../services/DriverService';
import { processExcelFile } from '../utils/excelUtils';
import { bulkUploadValidationSchema } from '../validation/driverValidation';

export const useDriverUpload = ({ onSnack, onSuccess } = {}) => {
  const [uploadStatus, setUploadStatus] = useState(null);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [tableData, setTableData] = useState(null);
  const [editRowIdx, setEditRowIdx] = useState(null);
  const [editRowData, setEditRowData] = useState([]);

  const handleFileUpload = async (file) => {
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
        Object.keys(bulkUploadValidationSchema.fields).forEach((key) => {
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
          bulkUploadValidationSchema.validateSync(rowObj, {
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

      const previewWithErrors = [headers, ...validatedRows];
      setPreviewData(previewWithErrors);
      setTableData([headers, ...dataRows]);
      setUploading(false);

      if (hasError) {
        setUploadStatus('error');
        setUploadMessage(
          `Validation errors found in ${failedRows.length} data row(s). Please review the highlighted errors below.`
        );
      } else {
        setUploadStatus('success');
        setUploadMessage('Bulk upload successful! All fields are correct.');
      }

      return { headers, dataRows, failedRows };
    } catch (err) {
      console.error('Unexpected file upload error:', err);
      setUploading(false);
      setUploadStatus('error');
      setUploadMessage(
        'Bulk upload failed. Please check your file and required fields.'
      );
      setPreviewData(null);
      setTableData(null);
      onSnack?.({
        message:
          'Bulk upload failed. Please check your file and required fields.',
        severity: 'error',
      });
      throw err;
    }
  };

  const handleEditRow = (rowIdx) => {
    setEditRowIdx(rowIdx);
    setEditRowData([
      ...previewData[rowIdx + 1].slice(0, previewData[0].length),
    ]);
  };

  const handleSaveRow = async (rowIdx) => {
    const headers = previewData[0];
    const rowObj = {};
    Object.keys(bulkUploadValidationSchema.fields).forEach((key) => {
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
      bulkUploadValidationSchema.validateSync(rowObj, { abortEarly: false });
    } catch (err) {
      if (err.inner)
        err.inner.forEach((e) => {
          errors[e.path] = e.message;
        });
    }

    const serializableErrors = JSON.parse(JSON.stringify(errors));

    const updatedPreviewData = previewData.map((row, idx) => {
      if (idx === rowIdx + 1) return [...editRowData, serializableErrors];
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
        if (rowErrors && Object.keys(rowErrors).length > 0) acc.push(index + 2);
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
  };

  const handleCancelEdit = () => {
    setEditRowIdx(null);
    setEditRowData([]);
  };

  const handleDeleteRow = (rowIdx) => {
    const updatedPreviewData = previewData.filter(
      (_, idx) => idx !== rowIdx + 1
    );
    setPreviewData(updatedPreviewData);

    const updatedTableData = tableData.filter((_, idx) => idx !== rowIdx + 1);
    setTableData(updatedTableData);

    const remainingRows = updatedPreviewData.slice(1);
    const failedRows = remainingRows.reduce((acc, row, index) => {
      const rowErrors = row[row.length - 1];
      if (rowErrors && Object.keys(rowErrors).length > 0) acc.push(index + 2);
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
  };

  const handleSendToBackend = async () => {
    if (!tableData || tableData.length < 2) return;

    const headers = tableData[0];
    const jsonData = tableData.slice(1).map((row) => {
      const obj = {};
      headers.forEach((header, idx) => {
        obj[header] = row[idx];
      });
      return obj;
    });

    try {
      setUploading(true);
      const updates = jsonData.filter((d) => d.id);
      const creates = jsonData.filter((d) => !d.id);

      if (updates.length > 0) await updateBulkDrivers(updates);
      if (creates.length > 0) await createBulkDrivers(creates);

      onSnack?.({
        message: `Successfully processed ${jsonData.length} driver record(s)!`,
        severity: 'success',
      });
      onSuccess?.();
      // Reset
      setUploadStatus(null);
      setUploadMessage('');
      setPreviewData(null);
      setTableData(null);
    } catch (error) {
      let message = 'Bulk driver save failed.';
      if (error.response?.data?.message) message = error.response.data.message;
      else if (error.message) message = error.message;
      onSnack?.({ message, severity: 'error' });
      throw error;
    } finally {
      setUploading(false);
    }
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
};

export default useDriverUpload;
