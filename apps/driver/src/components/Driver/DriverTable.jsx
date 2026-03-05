import React from 'react';
import {
    Box,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Checkbox,
    Tooltip,
    Stack,
    IconButton,
    Chip,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { getTenantColors } from '@tms/shared';
import { useTranslation } from 'react-i18next';
import { getLabelFromList } from '../../utils/labelUtils';
import { eligibleVehicles } from '../../constants/driverOptions';

const DriverTable = ({
    drivers,
    selectedDrivers,
    isSelectionMode,
    allSelected,
    someSelected,
    handleSelectAll,
    handleCheckboxToggle,
    handleView,
    handleUpdate,
    handleDelete,
    userEmail,
}) => {
    const { t } = useTranslation('driver');
    const themeColors = getTenantColors(userEmail);

    return (
        <Box
            sx={{
                width: '100%',
                overflowX: 'auto',
                pr: { xs: 1, sm: 2 },
            }}
        >
            <TableContainer
                component={Paper}
                sx={{
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                    borderRadius: 2,
                    overflow: 'auto',
                    width: '100%',
                    maxHeight: 'calc(75vh - 100px)',
                }}
            >
                <Table size="small" stickyHeader>
                    <TableHead>
                        <TableRow>
                            {isSelectionMode && (
                                <TableCell padding="checkbox">
                                    <Checkbox
                                        checked={allSelected}
                                        indeterminate={someSelected}
                                        onChange={(e) => handleSelectAll(e.target.checked)}
                                        sx={{ color: themeColors.primary }}
                                    />
                                </TableCell>
                            )}
                            <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Driver ID</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Phone Number</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>License Number</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Categories</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                            <TableCell align="center" sx={{ fontWeight: 600 }}>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {drivers.map((driver) => {
                            const isChecked = selectedDrivers.some(
                                (item) => item.id === driver.id
                            );
                            const displayName = `${driver.firstName || ''} ${driver.lastName || ''}`.trim() || 'N/A';
                            const active = driver.active !== false;

                            return (
                                <TableRow
                                    key={driver.id}
                                    hover
                                    onClick={() => handleView(driver)}
                                    sx={{ cursor: 'pointer' }}
                                >
                                    {isSelectionMode && (
                                        <TableCell padding="checkbox">
                                            <Checkbox
                                                checked={isChecked}
                                                onClick={(e) => e.stopPropagation()}
                                                onChange={() => handleCheckboxToggle(driver.id)}
                                                sx={{ color: themeColors.primary }}
                                            />
                                        </TableCell>
                                    )}
                                    <TableCell sx={{ fontWeight: 500 }}>{displayName}</TableCell>
                                    <TableCell>{driver.id || 'N/A'}</TableCell>
                                    <TableCell>{driver.primaryPhoneNumber || 'N/A'}</TableCell>
                                    <TableCell>{driver.licenseNumber || 'N/A'}</TableCell>
                                    <TableCell>
                                        <Box display="flex" gap={0.5} flexWrap="wrap">
                                            {driver.vehicleCategories && driver.vehicleCategories.length > 0 ? (
                                                driver.vehicleCategories.slice(0, 2).map((cat, idx) => (
                                                    <Chip
                                                        key={`${cat}-${idx}`}
                                                        label={getLabelFromList(eligibleVehicles, cat)}
                                                        size="small"
                                                        sx={{
                                                            backgroundColor: '#DDEDFF',
                                                            color: '#053E7F',
                                                            fontSize: '0.7rem',
                                                            height: '20px',
                                                            borderRadius: '4px',
                                                        }}
                                                    />
                                                ))
                                            ) : (
                                                '-'
                                            )}
                                            {driver.vehicleCategories?.length > 2 && (
                                                <Chip
                                                    label={`+${driver.vehicleCategories.length - 2}`}
                                                    size="small"
                                                    sx={{ fontSize: '0.7rem', height: '20px' }}
                                                />
                                            )}
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={active ? t('status.active') : t('status.inactive')}
                                            size="small"
                                            sx={{
                                                backgroundColor: active ? '#006355' : '#CACACA',
                                                color: active ? '#EBFFF8' : '#F7F7F7',
                                                fontWeight: 600,
                                                fontSize: '0.75rem',
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <Stack direction="row" spacing={1} justifyContent="center" onClick={(e) => e.stopPropagation()}>
                                            <Tooltip title="View">
                                                <IconButton size="small" onClick={() => handleView(driver)}>
                                                    <VisibilityIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Edit">
                                                <IconButton size="small" onClick={() => handleUpdate(driver)}>
                                                    <EditIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Delete">
                                                <IconButton size="small" onClick={() => handleDelete(driver.id)}>
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
};

export default DriverTable;
