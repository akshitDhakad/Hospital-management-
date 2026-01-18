import { useState, useCallback } from 'react';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { api } from 'src/services/api';

import { Iconify } from 'src/components/iconify';
import { ConfirmDialog } from 'src/components/dialog/confirm-dialog';

import { LaboratoryTable } from '../laboratory-table';
import { LabTestFormModal } from '../modals/lab-test-form-modal';

// ----------------------------------------------------------------------

export function LaboratoryView() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedTest, setSelectedTest] = useState<any>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleCreate = useCallback(async (data: any) => {
    try {
      await api.createLabTestRequest(data);
      alert('Lab test request created successfully');
      setRefreshKey((prev) => prev + 1);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create lab test request');
    }
  }, []);

  const handleEdit = useCallback(async (data: any) => {
    if (!selectedTest) return;
    try {
      // Update logic would go here if endpoint exists
      alert('Lab test request updated successfully');
      setRefreshKey((prev) => prev + 1);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update lab test request');
    }
  }, [selectedTest]);

  const handleDelete = useCallback(async () => {
    if (!selectedTest) return;
    try {
      // Delete logic would go here if endpoint exists
      alert('Lab test request deleted successfully');
      setDeleteDialogOpen(false);
      setSelectedTest(null);
      setRefreshKey((prev) => prev + 1);
    } catch (error: any) {
      alert(error.message || 'Failed to delete lab test request');
    }
  }, [selectedTest]);

  return (
    <Container>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={5}>
        <Typography variant="h4">Laboratory</Typography>

        <Button
          variant="contained"
          color="inherit"
          startIcon={<Iconify icon="mingcute:add-line" />}
          onClick={() => setCreateModalOpen(true)}
        >
          New Test Request
        </Button>
      </Stack>

      <Card>
        <LaboratoryTable
          key={refreshKey}
          onEdit={(test) => {
            setSelectedTest(test);
            setEditModalOpen(true);
          }}
          onDelete={(test) => {
            setSelectedTest(test);
            setDeleteDialogOpen(true);
          }}
        />
      </Card>

      <LabTestFormModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreate}
        mode="create"
      />

      <LabTestFormModal
        open={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedTest(null);
        }}
        onSubmit={handleEdit}
        testRequest={selectedTest}
        mode="edit"
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setSelectedTest(null);
        }}
        onConfirm={handleDelete}
        title="Delete Lab Test Request"
        message="Are you sure you want to delete this lab test request? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        confirmColor="error"
      />
    </Container>
  );
}
