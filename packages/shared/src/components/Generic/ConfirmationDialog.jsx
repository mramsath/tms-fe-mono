import React, { useRef } from "react";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { Button } from "primereact/button";

const ConfirmationDialog = ({ visible, onAccept, onReject, message = "Are you sure you want to delete?", header = "Confirmation" }) => {
  const accept = () => {
    onAccept();
  };

  const reject = () => {
    onReject();
  };

  return (
    <ConfirmDialog
      visible={visible}
      onHide={onReject}
      message={message}
      header={header}
      icon="pi pi-exclamation-triangle"
      acceptLabel="Yes"
      rejectLabel="No"
      acceptClassName="p-button-danger"
      accept={accept}
      reject={reject}
    />
  );
};

export default ConfirmationDialog;
