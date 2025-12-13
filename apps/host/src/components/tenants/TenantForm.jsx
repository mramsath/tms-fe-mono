import React, { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  InputField,
  ActionButtons,
  GenericHeader,
  CustomTabs,
  authApiClient,
} from '@tms/shared';
import { createTenant, updateTenant } from '@tms/shared';

const TenantForm = ({ tenant, mode = 'add', onSaveComplete, onCancel, showSnackbar }) => {
  const [loadingUiData, setLoadingUiData] = useState(false);
  const [uiComponents, setUiComponents] = useState([]);
  const [uiTypesByComponent, setUiTypesByComponent] = useState({});
  const [selectedComponents, setSelectedComponents] = useState({});
  const [tabIndex, setTabIndex] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      setLoadingUiData(true);
      try {
        const response = await authApiClient.get('/ui-component', {
          params: { page: 0, size: 1000 }
        });
        const components = Array.isArray(response?.data)
          ? response.data
          : response?.data?.content || [];
        setUiComponents(components);
      } catch {
        setUiComponents([]);
      } finally {
        setLoadingUiData(false);
      }
    };
    fetchData();
  }, []);

  const ensureUiTypesLoaded = async (componentId) => {
    if (uiTypesByComponent[componentId]) return;
    try {
      const response = await authApiClient.get(`/ui-type/by-component/${componentId}`);
      const types = response?.data || [];
      setUiTypesByComponent((prev) => ({ ...prev, [componentId]: types }));
    } catch (e) {
      setUiTypesByComponent((prev) => ({ ...prev, [componentId]: [] }));
    }
  };

  const tabs = [{ label: 'Tenant Info' }, { label: 'UI Info' }];
  const stepFields = [
    ['tenantName', 'tenantDescription', 'resourceId', 'wialonAccessTokenId'],
    ['resourceId', 'wialonAccessTokenId'],
  ];

  const handleTabChange = async (event, newValue) => {
    if (newValue > tabIndex) {
      const fieldsToValidate = stepFields[tabIndex];
      await formik.setTouched(
        fieldsToValidate.reduce(
          (acc, field) => ({ ...acc, [field]: true }),
          {}
        ),
        true
      );
      const errors = await formik.validateForm();
      const hasStepErrors = fieldsToValidate.some((field) => errors[field]);
      if (!hasStepErrors) {
        setTabIndex(newValue);
      }
    } else {
      setTabIndex(newValue);
    }
  };

  const handleNext = async () => {
    const fieldsToValidate = stepFields[tabIndex];
    await formik.setTouched(
      fieldsToValidate.reduce((acc, field) => ({ ...acc, [field]: true }), {}),
      true
    );
    const errors = await formik.validateForm();
    const hasStepErrors = fieldsToValidate.some((field) => errors[field]);
    if (!hasStepErrors && tabIndex < tabs.length - 1) {
      setTabIndex(tabIndex + 1);
    }
  };

  const isLastTab = tabIndex === tabs.length - 1;

  const formik = useFormik({
    initialValues: {
      tenantName: tenant?.tenantName || '',
      tenantDescription: tenant?.tenantDescription || '',
      resourceId: tenant?.resourceId || '',
      wialonAccessTokenId: tenant?.wialonAccessTokenId || '',
    },
    enableReinitialize: true,
    validationSchema: Yup.object({
      tenantName: Yup.string().required('Tenant name is required'),
      tenantDescription: Yup.string().required('Tenant description is required'),
      resourceId: Yup.string(),
      wialonAccessTokenId: Yup.string(),
    }),
    onSubmit: async (values) => {
      try {
        const uiSelections = Object.entries(selectedComponents)
          .filter(([, v]) => v?.selected)
          .map(([componentId, v]) => ({ componentId, uiTypeId: v.uiTypeId }));
        const payload = { ...values, uiSelections };
        if (mode === 'edit' && tenant?.tenantId) {
          await updateTenant(tenant.tenantId, payload);
          if (showSnackbar)
            showSnackbar('Tenant updated successfully!', 'success');
        } else {
          await createTenant(payload);
          if (showSnackbar)
            showSnackbar('Tenant created successfully!', 'success');
        }
        if (onSaveComplete) onSaveComplete();
      } catch (error) {
        if (showSnackbar)
          showSnackbar(error?.response?.data?.message || error?.message || `Failed to ${mode === 'edit' ? 'update' : 'create'} tenant`, 'error');
      }
    },
  });

  // Initialize form when tenant changes (for edit mode)
  useEffect(() => {
    if (tenant && mode === 'edit') {
      formik.setValues({
        tenantName: tenant.tenantName || '',
        tenantDescription: tenant.tenantDescription || '',
        resourceId: tenant.resourceId || '',
        wialonAccessTokenId: tenant.wialonAccessTokenId || '',
      });

      if (tenant.uiSelections && Array.isArray(tenant.uiSelections)) {
        const existingSelections = {};
        tenant.uiSelections.forEach(selection => {
          if (selection.componentId && selection.uiTypeId) {
            existingSelections[selection.componentId] = {
              selected: true,
              uiTypeId: selection.uiTypeId
            };
          }
        });
        setSelectedComponents(existingSelections);

        tenant.uiSelections.forEach(selection => {
          if (selection.componentId) {
            ensureUiTypesLoaded(selection.componentId);
          }
        });
      }
    }
  }, [tenant, mode]);

  return (
    <Box
      bgcolor="#FFFFFF"
      m={{ xs: 0, md: 2 }}
      p={2}
      borderRadius={2}
      minHeight="30vh"
    >
      <form onSubmit={formik.handleSubmit}>
        <GenericHeader title={mode === 'edit' ? 'Edit Tenant' : 'Add Tenant'} onBackClick={onCancel} />
        <CustomTabs tabs={tabs} value={tabIndex} onChange={handleTabChange} />

        {tabIndex === 0 && (
          <Box display="grid" gridTemplateColumns="1fr" gap={2} p={2}>
            <InputField
              label="Tenant Name"
              name="tenantName"
              value={formik.values.tenantName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.tenantName && Boolean(formik.errors.tenantName)}
              helperText={formik.touched.tenantName && formik.errors.tenantName}
              required
            />
            <InputField
              label="Tenant Description"
              name="tenantDescription"
              value={formik.values.tenantDescription}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.tenantDescription && Boolean(formik.errors.tenantDescription)}
              helperText={formik.touched.tenantDescription && formik.errors.tenantDescription}
              required
            />
            <InputField
              label="Resource ID"
              name="resourceId"
              value={formik.values.resourceId}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.resourceId && Boolean(formik.errors.resourceId)}
              helperText={formik.touched.resourceId && formik.errors.resourceId}
            />
            <InputField
              label="Wialon Access Token ID"
              name="wialonAccessTokenId"
              value={formik.values.wialonAccessTokenId}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.wialonAccessTokenId && Boolean(formik.errors.wialonAccessTokenId)}
              helperText={formik.touched.wialonAccessTokenId && formik.errors.wialonAccessTokenId}
            />
          </Box>
        )}

        {tabIndex === 1 && (
          <Box display="grid" gridTemplateColumns="1fr" gap={2} p={2}>
            {uiComponents.map((comp) => (
              <Box key={comp.id} display="grid" gridTemplateColumns="auto 1fr 1fr" alignItems="center" gap={2}>
                <input
                  type="checkbox"
                  checked={Boolean(selectedComponents[comp.id]?.selected)}
                  onChange={async (e) => {
                    const selected = e.target.checked;
                    setSelectedComponents((prev) => ({
                      ...prev,
                      [comp.id]: { selected, uiTypeId: selected ? prev[comp.id]?.uiTypeId || '' : '' },
                    }));
                    if (selected) {
                      await ensureUiTypesLoaded(comp.id);
                    }
                  }}
                />
                <span>{comp.name}</span>
                <select
                  value={selectedComponents[comp.id]?.uiTypeId || ''}
                  onFocus={() => ensureUiTypesLoaded(comp.id)}
                  onChange={(e) =>
                    setSelectedComponents((prev) => ({
                      ...prev,
                      [comp.id]: { selected: true, uiTypeId: e.target.value },
                    }))
                  }
                  disabled={!selectedComponents[comp.id]?.selected}
                >
                  <option value="">Select UI Type</option>
                  {(uiTypesByComponent[comp.id] || []).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </Box>
            ))}
            {uiComponents.length === 0 && (
              <span>{loadingUiData ? 'Loading UI components...' : 'No UI components available'}</span>
            )}
          </Box>
        )}

        <ActionButtons
          onCancel={onCancel}
          onClear={() => formik.resetForm()}
          onSave={formik.handleSubmit}
          onNext={handleNext}
          isLastTab={isLastTab}
        />
      </form>
    </Box>
  );
};

export default TenantForm;

