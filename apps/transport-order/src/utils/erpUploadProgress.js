/** @typedef {{ message?: string, batchIndex?: number, batchTotal?: number }} ErpUploadProgressState */

export const EMPTY_ERP_UPLOAD_PROGRESS = {
  message: '',
  batchIndex: 0,
  batchTotal: 0,
};

/** @typedef {{ phase?: string, message?: string, batchIndex?: number, batchTotal?: number, orderCount?: number }} ErpUploadProgressEvent */

/**
 * @param {React.Dispatch<React.SetStateAction<ErpUploadProgressState>>} setErpUploadProgress
 * @returns {(event: ErpUploadProgressEvent) => void}
 */
export const createErpUploadOnProgress = (setErpUploadProgress) => (event) => {
  setErpUploadProgress((prev) => ({
    message: event?.message ?? prev.message,
    batchIndex: event?.batchIndex ?? (event?.phase === 'orders' ? 0 : prev.batchIndex),
    batchTotal: event?.batchTotal ?? (event?.phase === 'orders' ? 0 : prev.batchTotal),
  }));
};

/**
 * @param {(uploading: boolean) => void} setUploading
 * @param {React.Dispatch<React.SetStateAction<ErpUploadProgressState>>} setErpUploadProgress
 */
export const beginErpUpload = (setUploading, setErpUploadProgress) => {
  setUploading(true);
  setErpUploadProgress({
    message: 'Preparing upload…',
    batchIndex: 0,
    batchTotal: 0,
  });
};

/**
 * @param {(uploading: boolean) => void} setUploading
 * @param {React.Dispatch<React.SetStateAction<ErpUploadProgressState>>} setErpUploadProgress
 */
export const endErpUpload = (setUploading, setErpUploadProgress) => {
  setUploading(false);
  setErpUploadProgress(EMPTY_ERP_UPLOAD_PROGRESS);
};
