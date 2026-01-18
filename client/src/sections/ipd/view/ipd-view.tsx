import { useState, useCallback } from 'react';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { api } from 'src/services/api';

import { Iconify } from 'src/components/iconify';
import { ConfirmDialog } from 'src/components/dialog/confirm-dialog';

import { IPDTable } from '../ipd-table';
import { IPDFormModal } from '../modals/ipd-form-modal';

// ----------------------------------------------------------------------

export function IPDView() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedIPD, setSelectedIPD] = useState<any>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleCreate = useCallback(async (data: any) => {
    try {
      await api.createIPDAdmission(data);
      alert('IPD admission created successfully');
      setRefreshKey((prev) => prev + 1);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create IPD admission');
    }
  }, []);

  const handleEdit = useCallback(async (data: any) => {
    if (!selectedIPD) return;
    try {
      await api.updateIPDAdmission(selectedIPD.id, data);
      alert('IPD admission updated successfully');
      setRefreshKey((prev) => prev + 1);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update IPD admission');
    }
  }, [selectedIPD]);

  const handleDelete = useCallback(async () => {
    if (!selectedIPD) return;
    try {
      await api.deleteIPDAdmission(selectedIPD.id);
      alert('IPD admission deleted successfully');
      setDeleteDialogOpen(false);
      setSelectedIPD(null);
      setRefreshKey((prev) => prev + 1);
    } catch (error: any) {
      alert(error.message || 'Failed to delete IPD admission');
    }
  }, [selectedIPD]);

  return (
    <Container>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={5}>
        <Typography variant="h4">IPD Admissions</Typography>

        <Button
          variant="contained"
          color="inherit"
          startIcon={<Iconify icon="mingcute:add-line" />}
          onClick={() => setCreateModalOpen(true)}
        >
          New Admission
        </Button>
      </Stack>

      <Card>
        <IPDTable
          key={refreshKey}
          onEdit={(ipd) => {
            setSelectedIPD(ipd);
            setEditModalOpen(true);
          }}
          onDelete={(ipd) => {
            setSelectedIPD(ipd);
            setDeleteDialogOpen(true);
          }}
        />
      </Card>

      <IPDFormModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreate}
        mode="create"
      />

      <IPDFormModal
        open={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedIPD(null);
        }}
        onSubmit={handleEdit}
        ipdAdmission={selectedIPD}
        mode="edit"
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setSelectedIPD(null);
        }}
        onConfirm={handleDelete}
        title="Delete IPD Admission"
        message="Are you sure you want to delete this IPD admission? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        confirmColor="error"
      />
    </Container>
  );
}
