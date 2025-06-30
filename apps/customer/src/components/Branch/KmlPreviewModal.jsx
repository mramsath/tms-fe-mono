import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
  Alert,
  AlertTitle
} from '@mui/material';
import { 
  Send, 
  Close, 
  ExpandMore, 
  CheckCircle, 
  Error as ErrorIcon
} from '@mui/icons-material';

const KmlPreviewModal = ({
  open,
  onClose,
  parsedGeofenceData,
  fileName = null,
  customerId,
  onGeofencesCreated, // Callback when geofences are successfully created
  apiCreateFunction // Function to call API for creating geofences
}) => {
  const [expandedPanel, setExpandedPanel] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // 'success', 'error', or null
  const [submitMessage, setSubmitMessage] = useState('');

  if (!parsedGeofenceData || parsedGeofenceData.length === 0) return null;

  const handlePanelChange = (panel) => (event, isExpanded) => {
    setExpandedPanel(isExpanded ? panel : false);
  };

  const getTotalPoints = () => {
    return parsedGeofenceData.reduce((total, geofence) => total + geofence.geofencePoints.length, 0);
  };

  const createGeofencePayload = () => {
    return {
      customerId: customerId,
      geofences: parsedGeofenceData.map(geofence => ({
        name: geofence.name,
        description: geofence.description,
        type: geofence.geofenceType,
        points: geofence.geofencePoints
      })),
      source: fileName ? `kml_import:${fileName}` : 'kml_import',
      importedAt: new Date().toISOString()
    };
  };

  const handleSendGeofence = async () => {
    if (!parsedGeofenceData || parsedGeofenceData.length === 0) return;
    
    setIsSubmitting(true);
    setSubmitStatus(null);
    setSubmitMessage('');
    
    try {
      const geofencePayload = createGeofencePayload();
      
      console.log('Sending geofence JSON payload:', JSON.stringify(geofencePayload, null, 2));
      
      let response;
      if (apiCreateFunction) {
        // Use provided API function
        response = await apiCreateFunction(geofencePayload);
      } else {
        // Simulate API call for demo
        await new Promise(resolve => setTimeout(resolve, 2000));
        const isSuccess = Math.random() > 0.3; // 70% success rate for demo
        
        if (!isSuccess) {
          throw new Error('Failed to create geofences. Please check your data and try again.');
        }
        
        response = { success: true, count: parsedGeofenceData.length };
      }
      
      setSubmitStatus('success');
      setSubmitMessage(`Successfully created ${parsedGeofenceData.length} geofence(s) from ${fileName || 'KML file'}. The geofences are now available in your system.`);
      
      // Notify parent component about successful creation
      if (onGeofencesCreated) {
        onGeofencesCreated(response);
      }
      
    } catch (error) {
      console.error('Error creating geofences:', error);
      setSubmitStatus('error');
      setSubmitMessage(error.message || 'An unexpected error occurred while creating the geofences. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetry = () => {
    handleSendGeofence();
  };

  const handleModalClose = () => {
    // Reset state when closing
    setSubmitStatus(null);
    setSubmitMessage('');
    setIsSubmitting(false);
    setExpandedPanel(0);
    onClose();
  };

  const renderStatusAlert = () => {
    if (!submitStatus) return null;

    return (
      <Box mb={3}>
        <Alert 
          severity={submitStatus} 
          icon={submitStatus === 'success' ? <CheckCircle /> : <ErrorIcon />}
        >
          <AlertTitle>
            {submitStatus === 'success' ? 'Success!' : 'Error!'}
          </AlertTitle>
          {submitMessage}
        </Alert>
      </Box>
    );
  };

  const renderActionButtons = () => {
    if (submitStatus === 'success') {
      return (
        <Button onClick={handleModalClose} variant="contained" color="success">
          Close
        </Button>
      );
    }

    if (submitStatus === 'error') {
      return (
        <>
          <Button onClick={handleModalClose} color="inherit">
            Close
          </Button>
          <Button
            onClick={handleRetry}
            variant="contained"
            startIcon={<Send />}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Retrying...' : 'Retry'}
          </Button>
        </>
      );
    }

    // Default state (no submission yet)
    return (
      <>
        <Button onClick={handleModalClose} color="inherit">
          Cancel
        </Button>
        <Button
          onClick={handleSendGeofence}
          variant="contained"
          startIcon={<Send />}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Creating...' : `Create ${parsedGeofenceData.length} Geofence(s)`}
        </Button>
      </>
    );
  };

  const renderImportSummary = () => (
    <Box mb={3}>
      <Typography variant="subtitle1" gutterBottom>
        <strong>Import Summary</strong>
      </Typography>
      <Box display="flex" gap={2} mb={2}>
        <Chip 
          label={`Total Geofences: ${parsedGeofenceData.length}`} 
          color="primary" 
          variant="outlined" 
        />
        <Chip 
          label={`Total Points: ${getTotalPoints()}`} 
          color="secondary" 
          variant="outlined" 
        />
        {fileName && (
          <Chip 
            label={`File: ${fileName}`} 
            color="info" 
            variant="outlined" 
          />
        )}
      </Box>
    </Box>
  );

  const renderGeofenceDetails = () => (
    <>
      <Typography variant="subtitle2" gutterBottom>
        Geofence Details:
      </Typography>

      {parsedGeofenceData.map((geofence, index) => (
        <Accordion
          key={index}
          expanded={expandedPanel === index}
          onChange={handlePanelChange(index)}
          sx={{ mb: 1 }}
        >
          <AccordionSummary
            expandIcon={<ExpandMore />}
            aria-controls={`panel${index}-content`}
            id={`panel${index}-header`}
          >
            <Box display="flex" justifyContent="space-between" alignItems="center" width="100%">
              <Typography variant="subtitle2">
                {geofence.name}
              </Typography>
              <Box display="flex" gap={1} mr={2}>
                <Chip 
                  label={geofence.geofenceType} 
                  size="small" 
                  color="primary" 
                  variant="outlined" 
                />
                <Chip 
                  label={`${geofence.geofencePoints.length} points`} 
                  size="small" 
                  color="secondary" 
                  variant="outlined" 
                />
              </Box>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Box>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                <strong>Description:</strong> {geofence.description}
              </Typography>
              
              <Typography variant="subtitle3" gutterBottom sx={{ mt: 2, mb: 1 }}>
                Coordinate Points:
              </Typography>
              <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 300 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell>#</TableCell>
                      <TableCell>Latitude</TableCell>
                      <TableCell>Longitude</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {geofence.geofencePoints.map((point, pointIndex) => (
                      <TableRow key={pointIndex}>
                        <TableCell>{pointIndex + 1}</TableCell>
                        <TableCell>{point.latitude.toFixed(6)}</TableCell>
                        <TableCell>{point.longitude.toFixed(6)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          </AccordionDetails>
        </Accordion>
      ))}
    </>
  );

  const renderJsonPreview = () => (
    <Box mt={3} p={2} bgcolor="grey.50" borderRadius={1}>
      <Typography variant="subtitle2" gutterBottom>
        JSON Payload Preview:
      </Typography>
      <Box 
        component="pre" 
        sx={{ 
          fontSize: '0.75rem', 
          maxHeight: 200, 
          overflow: 'auto', 
          bgcolor: 'background.paper', 
          p: 1, 
          border: 1, 
          borderColor: 'divider',
          borderRadius: 1
        }}
      >
        {JSON.stringify(createGeofencePayload(), null, 2)}
      </Box>
    </Box>
  );

  const renderSuccessView = () => (
    <Box textAlign="center" py={3}>
      <Typography variant="h6" color="success.main" gutterBottom>
        Successfully created {parsedGeofenceData.length} geofence(s)!
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Your geofences have been imported and are now available in the system.
      </Typography>
    </Box>
  );

  return (
    <Dialog
      open={open}
      onClose={handleModalClose}
      maxWidth="lg"
      fullWidth
      disableEscapeKeyDown={isSubmitting}
    >
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">
            {submitStatus === 'success' ? 'Geofences Created Successfully' : 'KML Import Preview'}
          </Typography>
          <Button
            onClick={handleModalClose}
            color="inherit"
            size="small"
            startIcon={<Close />}
            disabled={isSubmitting}
          >
            Close
          </Button>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        {renderStatusAlert()}

        {!submitStatus && (
          <>
            {renderImportSummary()}
            <Divider sx={{ mb: 2 }} />
            {renderGeofenceDetails()}
            {renderJsonPreview()}
          </>
        )}

        {submitStatus === 'success' && renderSuccessView()}
      </DialogContent>
      
      <DialogActions>
        {renderActionButtons()}
      </DialogActions>
    </Dialog>
  );
};

export default KmlPreviewModal;