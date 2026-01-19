import { useState, useCallback } from 'react';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { api } from 'src/services/api';

import { Iconify } from 'src/components/iconify';
import { ConfirmDialog } from 'src/components/dialog/confirm-dialog';

import { PatientsTable } from '../patients-table';
import { PatientFormModal } from '../modals/patient-form-modal';

// ----------------------------------------------------------------------

export function PatientsView() {
  const [filters, setFilters] = useState({
    name: '',
    status: 'all',
  });
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleCreate = useCallback(async (data: any) => {
    try {
      await api.createPatient(data);
      alert('Patient created successfully');
      setRefreshKey((prev) => prev + 1);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create patient');
    }
  }, []);

  const handleEdit = useCallback(async (data: any) => {
    if (!selectedPatient) return;
    try {
      await api.updatePatient(selectedPatient.id, data);
      alert('Patient updated successfully');
      setRefreshKey((prev) => prev + 1);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update patient');
    }
  }, [selectedPatient]);

  const handleDelete = useCallback(async () => {
    if (!selectedPatient) return;
    try {
      await api.deletePatient(selectedPatient.id);
      alert('Patient deleted successfully');
      setDeleteDialogOpen(false);
      setSelectedPatient(null);
      setRefreshKey((prev) => prev + 1);
    } catch (error: any) {
      alert(error.message || 'Failed to delete patient');
    }
  }, [selectedPatient]);

  return (
    <Container>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={5}>
        <Typography variant="h4">Patients</Typography>

        <Stack direction="row" spacing={2}>
          <Button
            variant="contained"
            color="inherit"
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={() => setCreateModalOpen(true)}
          >
            New Patient
          </Button>
        </Stack>
      </Stack>

      <Card>
        <PatientsTable
          key={refreshKey}
          filters={filters}
          onFiltersChange={setFilters}
          onEdit={(patient) => {
            setSelectedPatient(patient);
            setEditModalOpen(true);
          }}
          onDelete={(patient) => {
            setSelectedPatient(patient);
            setDeleteDialogOpen(true);
          }}
        />
      </Card>

      <PatientFormModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreate}
        mode="create"
      />

      <PatientFormModal
        open={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedPatient(null);
        }}
        onSubmit={handleEdit}
        patient={selectedPatient}
        mode="edit"
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setSelectedPatient(null);
        }}
        onConfirm={handleDelete}
        title="Delete Patient"
        message={`Are you sure you want to delete ${selectedPatient?.firstName} ${selectedPatient?.lastName}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        confirmColor="error"
      />
    </Container>
  );
}
