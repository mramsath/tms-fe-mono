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

const BranchTable = ({
    branches,
    selectedBranches,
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
    const { t } = useTranslation('customer');
    const themeColors = getTenantColors(userEmail);

    return (
        <Box
            sx={{
                width: '100%',
                overflowX: 'auto',
                pr: { xs: 1, sm: 2 },
                '@media (min-width: 820px) and (max-width: 1180px)': {
                    pr: 3,
                    overflowX: 'auto',
                },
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
                            <TableCell sx={{ fontWeight: 600 }}>Branch Name</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Contact Person</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Phone</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Address</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                            <TableCell align="center" sx={{ fontWeight: 600 }}>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {branches.map((branch) => {
                            const isChecked = selectedBranches.some(
                                (item) => (item.id || item.branchId) === (branch.id || branch.branchId)
                            );
                            const contact = branch.primaryContactDTO || {};
                            const address = branch.addressDTO || {};
                            const isActive = branch.active !== false;

                            return (
                                <TableRow
                                    key={branch.id || branch.branchId}
                                    hover
                                    onClick={() => handleView(branch)}
                                    sx={{ cursor: 'pointer' }}
                                >
                                    {isSelectionMode && (
                                        <TableCell padding="checkbox">
                                            <Checkbox
                                                checked={isChecked}
                                                onClick={(e) => e.stopPropagation()}
                                                onChange={() => handleCheckboxToggle(branch.id || branch.branchId)}
                                                sx={{ color: themeColors.primary }}
                                            />
                                        </TableCell>
                                    )}
                                    <TableCell sx={{ fontWeight: 500 }}>{branch.branchName}</TableCell>
                                    <TableCell>{`${contact.firstName || ''} ${contact.lastName || ''}`.trim() || '-'}</TableCell>
                                    <TableCell>{contact.email || '-'}</TableCell>
                                    <TableCell>{contact.phoneNumber || '-'}</TableCell>
                                    <TableCell>
                                        <Tooltip title={`${address.street || ''}, ${address.area || ''}, ${address.city || ''}`.trim()}>
                                            <Box sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {`${address.street || ''}, ${address.area || ''}, ${address.city || ''}`.trim() || '-'}
                                            </Box>
                                        </Tooltip>
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={isActive ? 'Active' : 'Inactive'}
                                            size="small"
                                            sx={{
                                                backgroundColor: isActive ? '#E8F5E9' : '#FFEBEE',
                                                color: isActive ? '#2E7D32' : '#C62828',
                                                fontWeight: 600,
                                                fontSize: '0.75rem',
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <Stack direction="row" spacing={1} justifyContent="center" onClick={(e) => e.stopPropagation()}>
                                            <Tooltip title="View">
                                                <IconButton size="small" onClick={() => handleView(branch)}>
                                                    <VisibilityIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Edit">
                                                <IconButton size="small" onClick={() => handleUpdate(branch)}>
                                                    <EditIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Delete">
                                                <IconButton size="small" onClick={() => handleDelete(branch.id || branch.branchId)}>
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

export default BranchTable;
