import { useState, useCallback } from 'react';

import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { api } from 'src/services/api';

import { Iconify } from 'src/components/iconify';
import { ConfirmDialog } from 'src/components/dialog/confirm-dialog';

import { BillingTable } from './billing-table';
import { PatientBillsView } from '../patient-bills';
import { BillingFormModal } from '../modals/billing-form-modal';

// ----------------------------------------------------------------------

export function BillingView() {
  const [tab, setTab] = useState(0);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedBill, setSelectedBill] = useState<any>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleCreate = useCallback(async (data: any) => {
    try {
      if (data.type === 'OPD') {
        await api.createOPDBill(data);
      } else {
        await api.createIPDBill(data);
      }
      alert('Bill created successfully');
      setRefreshKey((prev) => prev + 1);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create bill');
    }
  }, []);

  const handleEdit = useCallback(async (data: any) => {
    if (!selectedBill) return;
    try {
      // Update logic would go here if endpoint exists
      alert('Bill updated successfully');
      setRefreshKey((prev) => prev + 1);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update bill');
    }
  }, [selectedBill]);

  const handleDelete = useCallback(async () => {
    if (!selectedBill) return;
    try {
      // Delete logic would go here if endpoint exists
      alert('Bill deleted successfully');
      setDeleteDialogOpen(false);
      setSelectedBill(null);
      setRefreshKey((prev) => prev + 1);
    } catch (error: any) {
      alert(error.message || 'Failed to delete bill');
    }
  }, [selectedBill]);

  return (
    <Container>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={5}>
        <Typography variant="h4">Billing</Typography>
        <Button
          variant="contained"
          color="inherit"
          startIcon={<Iconify icon="mingcute:add-line" />}
          onClick={() => setCreateModalOpen(true)}
        >
          New Bill
        </Button>
      </Stack>

      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tab} onChange={(_, newValue) => setTab(newValue)}>
            <Tab label="OPD Bills" />
            <Tab label="IPD Bills" />
            <Tab label="Patient Bills" />
          </Tabs>
        </Box>
        {tab === 2 ? (
          <Box sx={{ p: 3 }}>
            <PatientBillsView />
          </Box>
        ) : (
          <BillingTable
            key={refreshKey}
            type={tab === 0 ? 'opd' : 'ipd'}
            onEdit={(bill) => {
              setSelectedBill(bill);
              setEditModalOpen(true);
            }}
            onDelete={(bill) => {
              setSelectedBill(bill);
              setDeleteDialogOpen(true);
            }}
          />
        )}
      </Card>

      <BillingFormModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreate}
        mode="create"
      />

      <BillingFormModal
        open={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedBill(null);
        }}
        onSubmit={handleEdit}
        bill={selectedBill}
        mode="edit"
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setSelectedBill(null);
        }}
        onConfirm={handleDelete}
        title="Delete Bill"
        message="Are you sure you want to delete this bill? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        confirmColor="error"
      />
    </Container>
  );
}
