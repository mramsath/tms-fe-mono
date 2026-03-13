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
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt';
import { getTenantColors } from '@tms/shared';
import { useTranslation } from 'react-i18next';
import {
    getDutyLabel,
    getVehicleCategoryLabel,
} from '../../../utils/labelUtils';
import {
    getDutyColors,
    getVehicleCategoryColors,
} from '../../../constants/vehicleColors';

const VehicleTable = ({
    vehicles,
    selectedVehicles,
    isSelectionMode,
    allSelected,
    someSelected,
    handleSelectAll,
    handleCheckboxToggle,
    handleView,
    handleUpdate,
    handleDelete,
    handleAssignDriver,
    userEmail,
}) => {
    const { t } = useTranslation('vehicle');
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
                            <TableCell sx={{ fontWeight: 600 }}>Plate Number</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Duty</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Category</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Model Year</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Assigned Driver</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Capacity</TableCell>
                            <TableCell align="center" sx={{ fontWeight: 600 }}>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {vehicles.map((vehicle) => {
                            const isChecked = selectedVehicles.some(
                                (item) => item.id === vehicle.id
                            );
                            const dutyColors = getDutyColors(vehicle.duty);
                            const categoryColors = getVehicleCategoryColors(vehicle.vehicleCategory);

                            return (
                                <TableRow
                                    key={vehicle.id}
                                    hover
                                    onClick={() => handleView(vehicle)}
                                    sx={{ cursor: 'pointer' }}
                                >
                                    {isSelectionMode && (
                                        <TableCell padding="checkbox">
                                            <Checkbox
                                                checked={isChecked}
                                                onClick={(e) => e.stopPropagation()}
                                                onChange={() => handleCheckboxToggle(vehicle.id)}
                                                sx={{ color: themeColors.primary }}
                                            />
                                        </TableCell>
                                    )}
                                    <TableCell sx={{ fontWeight: 500 }}>{vehicle.name || 'N/A'}</TableCell>
                                    <TableCell>{vehicle.registrationPlate || 'N/A'}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={getDutyLabel(vehicle.duty) || 'N/A'}
                                            size="small"
                                            sx={{
                                                ...dutyColors,
                                                fontWeight: 600,
                                                fontSize: '0.75rem',
                                                borderRadius: '4px',
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={getVehicleCategoryLabel(vehicle.vehicleCategory) || 'Not set'}
                                            size="small"
                                            sx={{
                                                ...categoryColors,
                                                fontWeight: 600,
                                                fontSize: '0.75rem',
                                                borderRadius: '4px',
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell>{vehicle.modelYear || vehicle.yearOfManufactor || 'N/A'}</TableCell>
                                    <TableCell>{vehicle.driverDTO?.firstName || t('notAssignedYet')}</TableCell>
                                    <TableCell>{vehicle.capacity || 'N/A'}</TableCell>
                                    <TableCell align="center">
                                        <Stack direction="row" spacing={1} justifyContent="center" onClick={(e) => e.stopPropagation()}>
                                            <Tooltip title="View">
                                                <IconButton size="small" onClick={() => handleView(vehicle)}>
                                                    <VisibilityIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Edit">
                                                <IconButton size="small" onClick={() => handleUpdate(vehicle)}>
                                                    <EditIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Assign Driver">
                                                <IconButton size="small" onClick={() => handleAssignDriver(vehicle)}>
                                                    <PersonAddAltIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Delete">
                                                <IconButton size="small" onClick={() => handleDelete(vehicle.id)}>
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

export default VehicleTable;
