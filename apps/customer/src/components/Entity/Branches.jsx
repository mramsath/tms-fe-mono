import React, { useState, useEffect } from 'react';
import Entities from './Entities';
import { Box, Button } from '@mui/material';
import ArrowBack from '@mui/icons-material/ArrowBack'; // Import the back arrow icon
import BranchCard from './BranchCard';

import { useTranslation } from 'react-i18next';
import { AutocompleteField, GenericSearch, OpenFormButton, StatusDropdown, StatusIndicators } from '@tms/shared';


const dummyStatuses = [
    { status: 'All', count: 10 },
    { status: 'Active', count: 5 },
    { status: 'Inactive', count: 3 },
    { status: 'Pending', count: 2 },
];

const dummyBranches = [
    {
        id: 'B123',
        name: 'Branch 1',
        status: 'Active',
        entityId: 'E123',
        entityName: 'Entity 1',
        location: 'New York, USA',
        phone: '+1 123-456-7890',
        email: 'branch1@example.com',
        primaryContact: 'John Doe',
    },
    {
        id: 'B124',
        name: 'Branch 2',
        status: 'Inactive',
        entityId: 'E123',
        entityName: 'Entity 1',
        location: 'Los Angeles, USA',
        phone: '+1 987-654-3210',
        email: 'branch2@example.com',
        primaryContact: 'Jane Smith',
    },
    {
        id: 'B125',
        name: 'Branch 3',
        status: 'Active',
        entityId: 'E124',
        entityName: 'Entity 2',
        location: 'New York, USA',
        phone: '+1 123-456-7890',
        email: 'branch1@example.com',
        primaryContact: 'John Doe',
    },
    {
        id: 'B126',
        name: 'Branch 4',
        status: 'Inactive',
        entityId: 'E125',
        entityName: 'Entity 3',
        location: 'Los Angeles, USA',
        phone: '+1 987-654-3210',
        email: 'branch2@example.com',
        primaryContact: 'Jane Smith',
    },
];

const Branches = ({ entityId }) => {
    const { t } = useTranslation("customer");
    const [branches, setBranches] = useState([]);
    const [showEntitiesPage, setShowEntitiesPage] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState('All');
    const [statuses, setStatuses] = useState(dummyStatuses);
    const [showBranchForm, setShowBranchForm] = useState(false);
    const [isStatusDropdown, setIsStatusDropdown] = useState(false);

    useEffect(() => {
        // Filter branches based on the provided entityId
        const filteredBranches = dummyBranches.filter(branch => branch.entityId === entityId);
        setBranches(filteredBranches);
    }, [entityId]);

    if (showEntitiesPage) {
        return <Entities />;
    }

    const handleStatusClick = (status) => {
        setSelectedStatus(status);
    };

    return (
        <Box style={{ height: '82vh', padding: 0, backgroundColor: '#F7F7F7', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Button
                startIcon={<ArrowBack />} // Add the back arrow icon here
                variant="outlined"
                onClick={() => setShowEntitiesPage(true)}
            >
                Back to Entities
            </Button>

            <Box display={'flex'} gap={2} justifyContent={'space-between'} alignItems={'flex-end'}>
                <Box width={600}>
                    <AutocompleteField
                        label={t('selectType')}
                        options={[]}
                        placeholder={t('type')}
                    />
                </Box>
                <Box flex={1}>
                    <GenericSearch
                        data={branches}
                        onSearch={(data) => setBranches(data)}
                        placeholder="Search branches..."
                    />
                </Box>
                <OpenFormButton
                    label={t('addNewEntity')}
                    onClick={() => setShowBranchForm(true)}
                    backgroundColor="#313131"
                    color="#FFFFFF"
                    fontSize={{ xs: '9px', md: '12px' }}
                    sx={{ whiteSpace: 'nowrap', height: '67%' }}
                />
            </Box>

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

            <h2>Branches for Entity {entityId}</h2>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                {branches.length > 0 ? (
                    branches.map(branch => (
                        <BranchCard key={branch.id} branch={branch} />
                    ))
                ) : (
                    <Box sx={{ textAlign: 'center', width: '100%', marginTop: '16px' }}>
                        <h3>No branches found</h3>
                    </Box>
                )}
            </Box>
        </Box>
    );
};

export default Branches;