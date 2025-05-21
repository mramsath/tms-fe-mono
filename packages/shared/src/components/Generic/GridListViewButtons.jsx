import React from 'react';
import { Box, Button, useMediaQuery } from '@mui/material';
import GridViewIcon from '@mui/icons-material/GridView';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import { use } from 'i18next';

const GridListViewButtons = ({ viewType, setViewType }) => {

    const isMobile = useMediaQuery('(max-width: 415px)');

    return (
        <Box display="flex" justifyContent={'space-between'} width={'auto'} gap={0} borderRadius="4px" border="1px solid #CACACA">
            <Button
                startIcon={!isMobile && <GridViewIcon />}
                sx={{
                    bgcolor: viewType === 'grid' ? 'transparent' : '#ffffff',
                    color: '#4A4A4A',
                    fontSize: '12px',
                    padding: '6px 12px',
                    textTransform: 'none',
                    width:'50%',
                }}
                onClick={() => setViewType('grid')}
            >
                {isMobile ? <GridViewIcon /> : 'Grid'}
            </Button>
            <Button
                startIcon={!isMobile && <FormatListBulletedIcon />}
                sx={{
                    bgcolor: viewType === 'list' ? 'transparent' : '#ffffff',
                    color: '#4A4A4A',
                    fontSize: '12px',
                    padding: '6px 12px',
                    textTransform: 'none',
                    width:'50%',
                }}
                onClick={() => setViewType('list')}
            >
                {isMobile ? <FormatListBulletedIcon /> : 'List'}
            </Button>
        </Box>
    );
};

export default GridListViewButtons;