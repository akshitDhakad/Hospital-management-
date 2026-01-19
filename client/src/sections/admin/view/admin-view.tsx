import { useState } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { DashboardContent } from 'src/layouts/dashboard';

import { SystemSettings } from '../system-settings';
import { UserManagement } from '../user-management';
import { BranchManagement } from '../branch-management';

// ----------------------------------------------------------------------

const TABS = [
  { value: 'users', label: 'User Management' },
  { value: 'branches', label: 'Branch Management' },
  { value: 'settings', label: 'System Settings' },
];

export function AdminView() {
  const [currentTab, setCurrentTab] = useState('users');

  return (
    <DashboardContent>
      <Container maxWidth="xl">
        <Typography variant="h4" sx={{ mb: 5 }}>
          Super Admin Panel
        </Typography>

        <Card>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={currentTab} onChange={(_, newValue) => setCurrentTab(newValue)}>
              {TABS.map((tab) => (
                <Tab key={tab.value} label={tab.label} value={tab.value} />
              ))}
            </Tabs>
          </Box>

          <Box sx={{ p: 3 }}>
            {currentTab === 'users' && <UserManagement />}
            {currentTab === 'branches' && <BranchManagement />}
            {currentTab === 'settings' && <SystemSettings />}
          </Box>
        </Card>
      </Container>
    </DashboardContent>
  );
}
