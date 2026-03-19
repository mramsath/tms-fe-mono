import React, { useState } from 'react';
import {
    Box,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    Button,
    TextField,
    Autocomplete,
    Chip
} from '@mui/material';
import { Delete, Edit, Add, Save, Cancel } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

const UomTable = ({ initialData = [], onChange, baseUom = '' }) => {
    const { t } = useTranslation('transportOrder');
    const [uomData, setUomData] = useState(initialData.length > 0 ? initialData : [
        // {
        //     id: 1,
        //     uomCode: 'KG',
        //     uomName: 'Kilogram',
        //     type: ['Sales', 'Purchase'],
        //     factor: 1,
        //     preview: '1 KG = 1 Piece',
        //     isEditing: false
        // },
        // {
        //     id: 2,
        //     uomCode: 'G',
        //     uomName: 'Gram',
        //     type: ['Sales'],
        //     factor: 150,
        //     preview: '1000 G = 1 Piece',
        //     isEditing: false
        // }
    ]);

    const [editingRow, setEditingRow] = useState(null);

    // UOM options with code and name mapping
    const uomMasterData = [
        { code: 'KG', name: 'Kilogram' },
        { code: 'G', name: 'Gram' },
        { code: 'LB', name: 'Pound' },
        { code: 'L', name: 'Liter' },
        { code: 'ML', name: 'Milliliter' },
        { code: 'M', name: 'Meter' },
        { code: 'CM', name: 'Centimeter' },
        { code: 'MM', name: 'Millimeter' },
        { code: 'FT', name: 'Feet' },
        { code: 'INCH', name: 'Inch' },
        { code: 'M3', name: 'Cubic Meter' },
        { code: 'CM3', name: 'Cubic Centimeter' },
        { code: 'BOX', name: 'Box' },
        { code: 'CARTON', name: 'Carton' },
        { code: 'PALLET', name: 'Pallet' },
        { code: 'BUNDLE', name: 'Bundle' },
        { code: 'SET', name: 'Set' },
        {code: 'CRATE', name: 'Crate' }
    ];

    // Predefined conversion factors based on base UOM
    const conversionFactors = {
        'piece': {
            'Box': 12,
            'Carton': 10,
            'Pallet': 48,
            'Bundle': 6,
            'Set': 4,
            'Kilogram': 1,
            'Gram': 0.001,
            'Pound': 2.20462
        },
        'box': {
            'Piece': 0.083, // 1/12
            'Carton': 0.833, // 10/12
            'Pallet': 4,
            'Bundle': 0.5,
            'Set': 0.333,
            'Kilogram': 12,
            'Gram': 0.012,
            'Pound': 26.4555
        },
        'pallet': {
            'Piece': 0.0208, // 1/48
            'Box': 0.25, // 12/48
            'Carton': 0.208, // 10/48
            'Bundle': 0.125,
            'Set': 0.083,
            'Kilogram': 48,
            'Gram': 0.048,
            'Pound': 105.822
        },
        'bundle': {
            'Piece': 0.167, // 1/6
            'Box': 2,
            'Carton': 1.667,
            'Pallet': 8,
            'Set': 0.667,
            'Kilogram': 6,
            'Gram': 0.006,
            'Pound': 13.2277
        },
        'set': {
            'Piece': 0.25, // 1/4
            'Box': 3,
            'Carton': 2.5,
            'Pallet': 12,
            'Bundle': 1.5,
            'Kilogram': 4,
            'Gram': 0.004,
            'Pound': 8.81849
        }
    };

    const typeOptions = ['Sales', 'Purchase'];

    const getNextId = () => {
        return uomData.length > 0 ? Math.max(...uomData.map(item => item.id)) + 1 : 1;
    };

    const generatePreview = (uomName, factor, baseUom) => {
        if (!uomName || !baseUom || factor === null || factor === undefined) {
            return '';
        }

        const baseUomCapitalized = baseUom.charAt(0).toUpperCase() + baseUom.slice(1);

        if (factor === 1) {
            return `1 ${uomName} = 1 ${baseUomCapitalized}`;
        } else if (factor < 1) {
            const inverseQuantity = Math.round(1 / factor);
            return `${inverseQuantity} ${uomName} = 1 ${baseUomCapitalized}`;
        } else {
            return `1 ${uomName} = ${factor} ${baseUomCapitalized}`;
        }
    };

    const updateData = (newData) => {
        setUomData(newData);
        if (onChange) {
            onChange(newData);
        }
    };

    const handleAddUom = () => {
        const newUom = {
            id: getNextId(),
            uomCode: '',
            uomName: '',
            type: [],
            factor: 1,
            preview: '',
            isEditing: true
        };
        const newData = [...uomData, newUom];
        updateData(newData);
        setEditingRow(newUom.id);
    };

    const handleEditUom = (id) => {
        const newData = uomData.map(item =>
            item.id === id ? { ...item, isEditing: true } : { ...item, isEditing: false }
        );
        updateData(newData);
        setEditingRow(id);
    };

    const handleSaveUom = (id) => {
        const newData = uomData.map(item =>
            item.id === id ? { ...item, isEditing: false } : item
        );
        updateData(newData);
        setEditingRow(null);
    };

    const handleCancelEdit = (id) => {
        const item = uomData.find(item => item.id === id);
        if (item && !item.uomCode) {
            // If it's a new row without data, remove it
            const newData = uomData.filter(item => item.id !== id);
            updateData(newData);
        } else {
            const newData = uomData.map(item =>
                item.id === id ? { ...item, isEditing: false } : item
            );
            updateData(newData);
        }
        setEditingRow(null);
    };

    const handleDeleteUom = (id) => {
        const newData = uomData.filter(item => item.id !== id);
        updateData(newData);
    };

    const handleUomFieldChange = (id, field, value) => {
        const newData = uomData.map(item => {
            if (item.id === id) {
                const updatedItem = { ...item, [field]: value };

                // Auto-populate uomCode when uomName is selected
                if (field === 'uomName') {
                    const selectedUom = uomMasterData.find(uom => uom.name === value);
                    if (selectedUom) {
                        updatedItem.uomCode = selectedUom.code;
                    }

                    // Auto-populate factor based on baseUom and uomName
                    if (baseUom && value && conversionFactors[baseUom.toLowerCase()]) {
                        const predefinedFactor = conversionFactors[baseUom.toLowerCase()][value];
                        if (predefinedFactor !== undefined) {
                            updatedItem.factor = predefinedFactor;
                        }
                    }

                    // Auto-generate preview
                    updatedItem.preview = generatePreview(value, updatedItem.factor, baseUom);
                }

                // Update preview when factor changes
                if (field === 'factor') {
                    updatedItem.preview = generatePreview(updatedItem.uomName, value, baseUom);
                }

                return updatedItem;
            }
            return item;
        });
        updateData(newData);
    };

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <h3>Unit of Measure Conversions</h3>
                <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={handleAddUom}
                    size="small"
                    disabled={editingRow !== null}
                >
                    Add UOM
                </Button>
            </Box>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>ID</TableCell>
                            <TableCell>UOM Code</TableCell>
                            <TableCell>UOM Name</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>Factor</TableCell>
                            <TableCell>Preview</TableCell>
                            <TableCell align="center">{t('actions.actions')}</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {uomData.map((row) => (
                            <TableRow key={row.id}>
                                <TableCell>
                                    {row.id}
                                </TableCell>
                                <TableCell>
                                    {row.isEditing ? (
                                        <TextField
                                            value={row.uomCode}
                                            size="small"
                                            disabled
                                            fullWidth
                                        />
                                    ) : (
                                        row.uomCode
                                    )}
                                </TableCell>
                                <TableCell>
                                    {row.isEditing ? (
                                        <Autocomplete
                                            value={row.uomName}
                                            onChange={(event, newValue) => handleUomFieldChange(row.id, 'uomName', newValue)}
                                            options={uomMasterData.map(option => option.name)}
                                            size="small"
                                            renderInput={(params) => (
                                                <TextField {...params} fullWidth />
                                            )}
                                        />
                                    ) : (
                                        row.uomName
                                    )}
                                </TableCell>
                                <TableCell>
                                    {row.isEditing ? (
                                        <Autocomplete
                                            multiple
                                            value={row.type}
                                            onChange={(event, newValue) => handleUomFieldChange(row.id, 'type', newValue)}
                                            options={typeOptions}
                                            size="small"
                                            renderTags={(value, getTagProps) =>
                                                value.map((option, index) => (
                                                    <Chip variant="outlined" label={option} {...getTagProps({ index })} key={index} />
                                                ))
                                            }
                                            renderInput={(params) => (
                                                <TextField {...params} fullWidth />
                                            )}
                                        />
                                    ) : (
                                        <Box display="flex" gap={0.5} flexWrap="wrap">
                                            {row.type?.map((type, index) => (
                                                <Chip key={index} label={type} size="small" variant="outlined" />
                                            ))}
                                        </Box>
                                    )}
                                </TableCell>
                                <TableCell>
                                    {row.isEditing ? (
                                        <TextField
                                            type="number"
                                            value={row.factor}
                                            onChange={(e) => handleUomFieldChange(row.id, 'factor', parseFloat(e.target.value) || 1)}
                                            size="small"
                                            fullWidth
                                        />
                                    ) : (
                                        row.factor
                                    )}
                                </TableCell>
                                {/* <TableCell>
                                    {row.isEditing ? (
                                        <TextField
                                            value={row.preview}
                                            onChange={(e) => handleUomFieldChange(row.id, 'preview', e.target.value)}
                                            size="small"
                                            fullWidth
                                        />
                                    ) : (
                                        row.preview
                                    )}
                                </TableCell> */}
                                <TableCell>
                                    {row.preview}
                                </TableCell>
                                <TableCell align="center">
                                    {row.isEditing ? (
                                        <Box display="flex" gap={1} justifyContent="center">
                                            <IconButton
                                                size="small"
                                                onClick={() => handleSaveUom(row.id)}
                                                color="primary"
                                            >
                                                <Save />
                                            </IconButton>
                                            <IconButton
                                                size="small"
                                                onClick={() => handleCancelEdit(row.id)}
                                                color="error"
                                            >
                                                <Cancel />
                                            </IconButton>
                                        </Box>
                                    ) : (
                                        <Box display="flex" gap={1} justifyContent="center">
                                            <IconButton
                                                size="small"
                                                onClick={() => handleEditUom(row.id)}
                                                color="primary"
                                                disabled={editingRow !== null}
                                            >
                                                <Edit />
                                            </IconButton>
                                            <IconButton
                                                size="small"
                                                onClick={() => handleDeleteUom(row.id)}
                                                color="error"
                                                disabled={editingRow !== null}
                                            >
                                                <Delete />
                                            </IconButton>
                                        </Box>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                        {uomData.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={7} align="center">
                                    No UOM data available
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
};

export default UomTable;
