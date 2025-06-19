import React, { useState, useEffect } from 'react';
import Entities from '../Entity/Entities';
import { Box, Button, Typography } from '@mui/material';
import ArrowBack from '@mui/icons-material/ArrowBack';
import BranchCard from './BranchCard';
import BranchSearch from './BranchSearch';
import { useTranslation } from 'react-i18next';
import { AutocompleteField, OpenFormButton, StatusDropdown, StatusIndicators } from '@tms/shared';
import { getAllCustomers } from '../../services/CustomerService';
import SingleBranchAddForm from './SingleBranchAddForm';

const dummyStatuses = [
    { status: 'All', count: 10 },
    { status: 'Active', count: 5 },
    { status: 'Inactive', count: 3 },
    { status: 'Pending', count: 2 },
];

const Branches = ({ customers: propCustomers, selectedCustomerId: propSelectedCustomerId, onCustomerChange }) => {
    const { t } = useTranslation("customer");
    const [customers, setCustomers] = useState(propCustomers || []);
    const [selectedCustomerId, setSelectedCustomerId] = useState(propSelectedCustomerId || null);
    const [loading, setLoading] = useState(false);
    const [allBranches, setAllBranches] = useState([]);
    const [filteredBranches, setFilteredBranches] = useState([]);
    const [showEntitiesPage, setShowEntitiesPage] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState('All');
    const [statuses, setStatuses] = useState(dummyStatuses);
    const [showBranchForm, setShowBranchForm] = useState(false);
    const [isStatusDropdown, setIsStatusDropdown] = useState(false);

    // Fetch customers if not provided as props
    const fetchCustomers = async () => {
        if (propCustomers && propCustomers.length > 0) {
            return; // Don't fetch if customers are already provided
        }

        setLoading(true);
        try {
            const response = await getAllCustomers({ page: 0, size: 1000 }); // Fetch all customers
            setCustomers(response.content || response);
            
            // If no selectedCustomerId is provided, select the first customer
            if (!propSelectedCustomerId && response.content && response.content.length > 0) {
                setSelectedCustomerId(response.content[0].customerId);
            }
        } catch (error) {
            console.error('Error fetching customers:', error);
            // Handle error - you might want to show a snackbar or error message
        } finally {
            setLoading(false);
        }
    };

    // Initial fetch of customers
    useEffect(() => {
        fetchCustomers();
    }, []);

    // Update local state when props change
    useEffect(() => {
        if (propCustomers) {
            setCustomers(propCustomers);
        }
    }, [propCustomers]);

    useEffect(() => {
        if (propSelectedCustomerId !== undefined) {
            setSelectedCustomerId(propSelectedCustomerId);
        }
    }, [propSelectedCustomerId]);

    useEffect(() => {
        // Find the selected customer and get their branch locations
        const selectedCustomer = customers.find(customer => customer.customerId === selectedCustomerId);
        const branches = selectedCustomer?.branchLocations || [];
        setAllBranches(branches);
        setFilteredBranches(branches);
    }, [customers, selectedCustomerId]);

    // If showing branch form, render it instead of the main content
    if (showBranchForm) {
        return (
            <Box sx={{
                height: '82vh',
                overflowY: 'auto',
                padding: '20px',
                backgroundColor: '#F7F7F7',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px'
            }}>
                <SingleBranchAddForm
                    customerId={selectedCustomerId}
                    onSaveComplete={() => {
                        setShowBranchForm(false);
                        // Optionally refresh branches here
                    }}
                />
            </Box>
        );
    }

    if (showEntitiesPage) {
        return <Entities />;
    }

    const handleStatusClick = (status) => {
        setSelectedStatus(status);
        // You can add status filtering logic here if needed
        if (status === 'All') {
            setFilteredBranches(allBranches);
        } else {
            const filtered = allBranches.filter(branch => branch.status === status);
            setFilteredBranches(filtered);
        }
    };

    const handleCustomerChange = (event, newValue) => {
        const newCustomerId = newValue?.customerId || newValue;
        setSelectedCustomerId(newCustomerId);
        
        // Call the prop callback if provided
        if (onCustomerChange) {
            onCustomerChange(newValue);
        }
    };

    const handleSearchResults = (results) => {
        setFilteredBranches(results);
    };

    if (loading) {
        return (
            <Box sx={{
                height: '82vh',
                backgroundColor: '#F7F7F7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <Typography variant="h6" color="textSecondary">
                    Loading customers...
                </Typography>
            </Box>
        );
    }

    return (
        <Box sx={{
            height: '82vh',
            backgroundColor: '#F7F7F7',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
        }}>
            {/* Combined Header, Controls, and Status Section */}
            <Box sx={{
                backgroundColor: '#fff',
                padding: '20px',
                borderRadius: '12px',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px'
            }}>
                {/* First Row: Back Button, Select Customer, Search */}
                <Box sx={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    gap: '16px'
                }}>
                    <Button
                        startIcon={<ArrowBack />}
                        variant="text"
                        onClick={() => setShowEntitiesPage(true)}
                        sx={{
                            color: '#666',
                            fontSize: '14px',
                            fontWeight: 500,
                            textTransform: 'none',
                            padding: '8px 16px',
                            borderRadius: '8px',
                            height: '48px',
                            '&:hover': {
                                backgroundColor: '#f0f0f0',
                                color: '#333'
                            }
                        }}
                    >
                        Back to Customers
                    </Button>

                    <Box sx={{ minWidth: 220 }}>
                        <AutocompleteField
                            options={customers}
                            value={selectedCustomerId}
                            onChange={handleCustomerChange}
                            placeholder={t('customer')}
                            getOptionLabel={(option) => option.name || option.customerName || ''}
                            valueKey="customerId"
                            labelKey="customerName"
                            disabled={loading || customers.length === 0}
                        />
                    </Box>
                    
                    <Box sx={{ flex: 1, minWidth: 200 }}>
                        <BranchSearch
                            branches={allBranches}
                            onFilteredResults={handleSearchResults}
                            placeholder="Search branches..."
                        />
                    </Box>
                </Box>

                {/* Second Row: Status Indicators and Add New Branch Button */}
                <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px'
                }}>
                    <Box sx={{ flex: 1 }}>
                        {isStatusDropdown ? (
                            <StatusDropdown
                                value={selectedStatus}
                                onChange={(e) => handleStatusClick(e.target.value)}
                                options={statuses}
                            />
                        ) : (
                            <StatusIndicators
                                statuses={statuses}
                                selectedStatus={selectedStatus}
                                handleStatusClick={handleStatusClick}
                            />
                        )}
                    </Box>

                    <OpenFormButton
                        label={t('addNewBranch')}
                        onClick={() => setShowBranchForm(true)}
                        backgroundColor="#232323"
                        color="#FFFFFF"
                        fontSize="14px"
                        sx={{
                            whiteSpace: 'nowrap',
                            height: '40px',
                            borderRadius: '8px',
                            fontWeight: 500,
                            padding: '0 24px',
                            minWidth: 'auto'
                        }}
                    />
                </Box>
            </Box>

            {/* Content Section */}
            <Box sx={{ flex: 1, overflow: 'auto' }}>
                {customers.length === 0 && !loading ? (
                    <Box sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '300px',
                        backgroundColor: '#fff',
                        borderRadius: '12px',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                    }}>
                        <Typography variant="h6" sx={{ color: '#666', mb: 1 }}>
                            No customers found
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#999' }}>
                            Please add some customers first
                        </Typography>
                    </Box>
                ) : filteredBranches.length > 0 ? (
                    <Box sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                        gap: '20px',
                        padding: '4px'
                    }}>
                        {filteredBranches.map(branch => (
                            <BranchCard key={branch.id} branch={branch} />
                        ))}
                    </Box>
                ) : (
                    <Box sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '300px',
                        backgroundColor: '#fff',
                        borderRadius: '12px',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                    }}>
                        <Typography variant="h6" sx={{ color: '#666', mb: 1 }}>
                            No branches found
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#999' }}>
                            {selectedCustomerId ? 'Try adjusting your search or filters' : 'Please select a customer to view branches'}
                        </Typography>
                    </Box>
                )}
            </Box>
        </Box>
    );
};

export default Branches;