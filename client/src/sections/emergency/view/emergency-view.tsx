import { useState, useCallback } from 'react';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { api } from 'src/services/api';

import { Iconify } from 'src/components/iconify';
import { ConfirmDialog } from 'src/components/dialog/confirm-dialog';

import { EmergencyTable } from '../emergency-table';
import { EmergencyFormModal } from '../modals/emergency-form-modal';

// ----------------------------------------------------------------------

export function EmergencyView() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [priorityFilter, setPriorityFilter] = useState<string>('');

  const filters =
    statusFilter || priorityFilter
      ? { ...(statusFilter && { status: statusFilter }), ...(priorityFilter && { priority: priorityFilter }) }
      : undefined;

  const handleCreate = useCallback(async (data: any) => {
    try {
      await api.createEmergencyRequest({
        patientId: data.patientId,
        doctorId: data.doctorId || undefined,
        chiefComplaint: data.chiefComplaint || undefined,
        priority: data.priority,
        status: data.status,
        notes: data.notes || undefined,
      });
      alert('Emergency request created successfully');
      setRefreshKey((prev) => prev + 1);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create emergency request');
    }
  }, []);

  const handleEdit = useCallback(
    async (data: any) => {
      if (!selectedRecord) return;
      try {
        await api.updateEmergencyRequest(selectedRecord.id, {
          doctorId: data.doctorId || null,
          chiefComplaint: data.chiefComplaint || null,
          priority: data.priority,
          status: data.status,
          notes: data.notes || null,
        });
        alert('Emergency request updated successfully');
        setRefreshKey((prev) => prev + 1);
      } catch (error: any) {
        throw new Error(error.message || 'Failed to update emergency request');
      }
    },
    [selectedRecord]
  );

  const handleDelete = useCallback(async () => {
    if (!selectedRecord) return;
    try {
      await api.deleteEmergencyRequest(selectedRecord.id);
      alert('Emergency request deleted successfully');
      setDeleteDialogOpen(false);
      setSelectedRecord(null);
      setRefreshKey((prev) => prev + 1);
    } catch (error: any) {
      alert((error as Error).message || 'Failed to delete emergency request');
    }
  }, [selectedRecord]);

  return (
    <Container>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={5}>
        <Typography variant="h4">Emergency Requests</Typography>

        <Button
          variant="contained"
          color="inherit"
          startIcon={<Iconify icon="mingcute:add-line" />}
          onClick={() => setCreateModalOpen(true)}
        >
          New Emergency Request
        </Button>
      </Stack>

      <Card sx={{ p: 2 }}>
        <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: 8, minWidth: 140 }}
          >
            <option value="">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: 8, minWidth: 140 }}
          >
            <option value="">All priorities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </Stack>

        <EmergencyTable
          key={refreshKey}
          refreshKey={refreshKey}
          filters={filters}
          onEdit={(row) => {
            setSelectedRecord(row);
            setEditModalOpen(true);
          }}
          onDelete={(row) => {
            setSelectedRecord(row);
            setDeleteDialogOpen(true);
          }}
        />
      </Card>

      <EmergencyFormModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreate}
        mode="create"
      />

      <EmergencyFormModal
        open={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedRecord(null);
        }}
        onSubmit={handleEdit}
        record={selectedRecord}
        mode="edit"
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setSelectedRecord(null);
        }}
        onConfirm={handleDelete}
        title="Delete Emergency Request"
        message="Are you sure you want to delete this emergency request? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        confirmColor="error"
      />
    </Container>
  );
}
