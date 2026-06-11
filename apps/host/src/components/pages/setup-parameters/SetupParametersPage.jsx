import React, { useState } from 'react';
import { Alert, Box, Paper, Typography } from '@mui/material';
import {
  CustomTabs,
  SETUP_PARAMETER_SECTIONS,
  getTenantColors,
} from '@tms/shared';
import MainContent from '../../main_content/MainContent';
import SetupParameterSectionPanel from './SetupParameterSectionPanel';
import ParameterPage from '../ParameterPage';

const SetupParametersPage = ({ userInfo }) => {
  const tenantColors = getTenantColors(userInfo?.tenantId);
  const [tabIndex, setTabIndex] = useState(0);

  const tabs = [
    ...SETUP_PARAMETER_SECTIONS.map((section) => ({
      label: section.label,
    })),
    {
      label: 'Advanced (API)',
    },
  ];

  const isAdvancedTab = tabIndex === SETUP_PARAMETER_SECTIONS.length;
  const activeSection = SETUP_PARAMETER_SECTIONS[tabIndex];

  return (
    <MainContent>
      <Box sx={{ p: { xs: 1.5, md: 2 }, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Paper
          elevation={0}
          sx={{
            p: 2,
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="h6" fontWeight={700}>
            Setup Parameters
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Configure feature behaviour by section. Values are stored locally for now
            and will sync with the backend later.
          </Typography>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
            overflow: 'hidden',
          }}
        >
          <CustomTabs
            tabs={tabs}
            value={tabIndex}
            onChange={(_event, nextValue) => setTabIndex(nextValue)}
            sx={{ px: 1, borderBottom: '1px solid', borderColor: 'divider' }}
          />

          <Box sx={{ p: 2 }}>
            {isAdvancedTab ? (
              <Box>
                <Alert severity="warning" sx={{ mb: 2 }}>
                  This tab connects to backend config-parameter APIs. Section tabs above
                  use local browser storage until backend sync is implemented.
                </Alert>
                <ParameterPage embedded />
              </Box>
            ) : (
              <SetupParameterSectionPanel
                section={activeSection}
                tenantColors={tenantColors}
              />
            )}
          </Box>
        </Paper>
      </Box>
    </MainContent>
  );
};

export default SetupParametersPage;
