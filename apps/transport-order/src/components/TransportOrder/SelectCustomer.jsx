import React from 'react';
import { Box, TextField, Typography } from '@mui/material';
import Autocomplete from '@mui/material/Autocomplete';
import { useTranslation } from 'react-i18next';
import { AutocompleteField } from '@tms/shared';


export const customers2 = [
    {
        id: 1,
        name: 'Maliban Biscuits Private Limited',
        generalInfo: {
            address: 'No: 320, cross mount road, Colombo 05',
            province: 'Western Province (zip code - 1232)',
        },
        contactInfo: {
            mobile: '2288918299',
            email: 'sales@maliban.lk',
            fax: '22237728',
            web: 'www.maliban.lk',
        },
        deliveryDetails: {
            pickup: [{ id: 1, address: 'No: 320, cross mount road, Colombo 05' }],
            drop: [{ id: 2, address: 'No: 320, cross mount road, Colombo 05' }],
        },
    },
    {
        id: 2,
        name: 'Ceylon Tea Exporters',
        generalInfo: {
            address: 'No: 45, tea estate road, Kandy',
            province: 'Central Province (zip code - 20000)',
        },
        contactInfo: {
            mobile: '1123456789',
            email: 'info@ceylontea.lk',
            fax: '112345678',
            web: 'www.ceylontea.lk',
        },
        deliveryDetails: {
            pickup: [{ id: 3, address: 'No: 45, tea estate road, Kandy' }],
            drop: [{ id: 4, address: 'No: 50, export zone, Colombo 01' }],
        },
    },
];

const SelectCustomer = ({ formik, customers }) => {

    const { t } = useTranslation('transportOrder');

    const selectedCustomerData = customers.find((c) => c.customerId === formik.values.customerId);

    return (
        <Box flex={1} p={2} borderRadius="8px" boxShadow={1} sx={{ border: '1px solid #E0E0E0' }}>
            <Typography variant="subtitle1" gutterBottom>
                {t('orders.customer')}{' '}
                {formik.errors.customerId && (
                    <span style={{ color: 'red' }}>(Required)</span>
                )}
            </Typography>
            <Autocomplete
                options={customers}
                getOptionLabel={(option) => option.customerName || ''}
                value={customers.find((c) => c.customerId === formik.values.customerId) || null}
                onChange={(event, newValue) => {
                    formik.setFieldValue('customerId', newValue?.customerId || 0);
                }}
                onBlur={formik.handleBlur}
                renderOption={(props, option) => (
                    <li {...props} key={option.customerId}>
                        {option.customerName}
                    </li>
                )}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        placeholder={t('orders.selectCustomer')}
                        fullWidth
                        name="customerId"
                        error={formik.touched.customerId && Boolean(formik.errors.customerId)}
                        helperText={formik.touched.customerId && formik.errors.customerId}
                        style={{ backgroundColor: '#FFFFFF', borderRadius: '8px' }}
                    />
                )}
            />

            {/* <AutocompleteField
                label={t('orders.customer')}
                options={customers}
                value={customers.find((c) => c.customerId === formik.values.customerId) || null}
                onChange={(event, newValue) => {
                    formik.setFieldValue('customerId', newValue?.customerId || 0);
                }}
                onBlur={formik.handleBlur}
                getOptionLabel={(option) => option.customerName || ''}
                renderOption={(props, option) => (
                    <li {...props} key={option.customerId}>
                        {option.customerName}
                    </li>
                )}
                placeholder={t('orders.selectCustomer')}
                error={formik.touched.customerId && Boolean(formik.errors.customerId)}
                required
            /> */}

            {selectedCustomerData && (
                <>
                    <Box mt={2}>
                        <Typography variant="subtitle1" gutterBottom>
                            {t('orders.generalInfo')}
                        </Typography>
                        <Box
                            p={2}
                            style={{
                                backgroundColor: '#E3F2FD',
                                borderRadius: '8px',
                                border: '1px solid #90CAF9',
                            }}
                        >
                            <Typography variant="body2">
                                <strong>{t('orders.addressInfo')}</strong>
                            </Typography>
                            {/* <Typography variant="body2">{selectedCustomerData.generalInfo.address}</Typography>
                            <Typography variant="body2">{selectedCustomerData.generalInfo.province}</Typography> */}
                        </Box>
                        <Box
                            p={2}
                            mt={1}
                            style={{
                                backgroundColor: '#E3F2FD',
                                borderRadius: '8px',
                                border: '1px solid #90CAF9',
                            }}
                        >
                            <Typography variant="body2">
                                <strong>{t('orders.contactInfo')}</strong>
                            </Typography>
                            {/* <Typography variant="body2">Mobile: {selectedCustomerData.contactInfo.mobile}</Typography>
                            <Typography variant="body2">Email: {selectedCustomerData.contactInfo.email}</Typography>
                            <Typography variant="body2">Fax: {selectedCustomerData.contactInfo.fax}</Typography>
                            <Typography variant="body2">Web: {selectedCustomerData.contactInfo.web}</Typography> */}
                            <Typography variant="body2">Mobile: {selectedCustomerData.contactInfo}</Typography>
                            <Typography variant="body2">Email: {selectedCustomerData.emailAddress}</Typography>
                            <Typography variant="body2">Fax: {selectedCustomerData.faxNumber}</Typography>
                            <Typography variant="body2">Web: {selectedCustomerData.website}</Typography>
                        </Box>
                    </Box>

                    <Box mt={2}>
                        <Typography variant="subtitle1" gutterBottom>
                            {t('orders.deliveryDetails')}
                        </Typography>
                        <Box
                            p={2}
                            style={{
                                backgroundColor: '#E3F2FD',
                                borderRadius: '8px',
                                border: '1px solid #90CAF9',
                            }}
                        >
                            <Typography variant="body2">
                                <strong>{t('orders.generalPickupAddress')}</strong>
                            </Typography>
                            {/* <Typography variant="body2">{selectedCustomerData.deliveryDetails.pickup.address}</Typography> */}
                        </Box>
                        <Box
                            p={2}
                            mt={1}
                            style={{
                                backgroundColor: '#E3F2FD',
                                borderRadius: '8px',
                                border: '1px solid #90CAF9',
                            }}
                        >
                            <Typography variant="body2">
                                <strong>{t('orders.generalDropAddress')}</strong>
                            </Typography>
                            {/* <Typography variant="body2">{selectedCustomerData.deliveryDetails.drop.address}</Typography> */}
                        </Box>
                    </Box>
                </>
            )}
        </Box>
    );
};

export default SelectCustomer;