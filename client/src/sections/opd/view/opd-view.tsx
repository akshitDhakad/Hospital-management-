import { useState, useCallback } from 'react';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { api } from 'src/services/api';

import { Iconify } from 'src/components/iconify';
import { ConfirmDialog } from 'src/components/dialog/confirm-dialog';

import { OPDTable } from '../opd-table';
import { OPDFormModal } from '../modals/opd-form-modal';

// ----------------------------------------------------------------------

export function OPDView() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedOPD, setSelectedOPD] = useState<any>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleCreate = useCallback(async (data: any) => {
    try {
      await api.createOPDRecord(data);
      alert('OPD record created successfully');
      setRefreshKey((prev) => prev + 1);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create OPD record');
    }
  }, []);

  const handleEdit = useCallback(async (data: any) => {
    if (!selectedOPD) return;
    try {
      await api.updateOPDRecord(selectedOPD.id, data);
      alert('OPD record updated successfully');
      setRefreshKey((prev) => prev + 1);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update OPD record');
    }
  }, [selectedOPD]);

  const handleDelete = useCallback(async () => {
    if (!selectedOPD) return;
    try {
      await api.deleteOPDRecord(selectedOPD.id);
      alert('OPD record deleted successfully');
      setDeleteDialogOpen(false);
      setSelectedOPD(null);
      setRefreshKey((prev) => prev + 1);
    } catch (error: any) {
      alert(error.message || 'Failed to delete OPD record');
    }
  }, [selectedOPD]);

  return (
    <Container>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={5}>
        <Typography variant="h4">OPD Records</Typography>

        <Button
          variant="contained"
          color="inherit"
          startIcon={<Iconify icon="mingcute:add-line" />}
          onClick={() => setCreateModalOpen(true)}
        >
          New OPD
        </Button>
      </Stack>

      <Card>
        <OPDTable
          key={refreshKey}
          onEdit={(opd) => {
            setSelectedOPD(opd);
            setEditModalOpen(true);
          }}
          onDelete={(opd) => {
            setSelectedOPD(opd);
            setDeleteDialogOpen(true);
          }}
        />
      </Card>

      <OPDFormModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreate}
        mode="create"
      />

      <OPDFormModal
        open={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedOPD(null);
        }}
        onSubmit={handleEdit}
        opdRecord={selectedOPD}
        mode="edit"
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setSelectedOPD(null);
        }}
        onConfirm={handleDelete}
        title="Delete OPD Record"
        message="Are you sure you want to delete this OPD record? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        confirmColor="error"
      />
    </Container>
  );
}
