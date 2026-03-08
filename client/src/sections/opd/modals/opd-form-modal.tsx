import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import InputLabel from '@mui/material/InputLabel';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { api } from 'src/services/api';

// ----------------------------------------------------------------------

type OPDFormData = {
  patientId: string;
  doctorId: string;
  chiefComplaint?: string;
  diagnosis?: string;
  notes?: string;
  nextVisitDate?: string;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
};

type OPDFormModalProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: OPDFormData) => Promise<void>;
  opdRecord?: any;
  mode?: 'create' | 'edit';
};

export function OPDFormModal({ open, onClose, onSubmit, opdRecord, mode = 'create' }: OPDFormModalProps) {
  const [formData, setFormData] = useState<OPDFormData>({
    patientId: '',
    doctorId: '',
    chiefComplaint: '',
    diagnosis: '',
    notes: '',
    nextVisitDate: '',
    status: 'ACTIVE',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    if (open) {
      loadPatientsAndDoctors();
    }
  }, [open]);

  useEffect(() => {
    if (opdRecord && mode === 'edit') {
      setFormData({
        patientId: opdRecord.patientId || '',
        doctorId: opdRecord.doctorId || '',
        chiefComplaint: opdRecord.chiefComplaint || '',
        diagnosis: opdRecord.diagnosis || '',
        notes: opdRecord.notes || '',
        nextVisitDate: opdRecord.nextVisitDate
          ? new Date(opdRecord.nextVisitDate).toISOString().split('T')[0]
          : '',
        status: opdRecord.status || 'ACTIVE',
      });
    } else {
      setFormData({
        patientId: '',
        doctorId: '',
        chiefComplaint: '',
        diagnosis: '',
        notes: '',
        nextVisitDate: '',
        status: 'ACTIVE',
      });
    }
    setError(null);
  }, [opdRecord, mode, open]);

  const loadPatientsAndDoctors = async () => {
    setLoadingData(true);
    try {
      const [patientsData, doctorsData] = await Promise.all([
        api.getPatients(1, 100).catch(() => ({ data: [] })),
        api.getDoctors().catch(() => []),
      ]);
      setPatients(patientsData.data || []);
      setDoctors(Array.isArray(doctorsData) ? doctorsData : []);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (field: keyof OPDFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    setError(null);
  };

  const handleSelectChange = (field: keyof OPDFormData) => (e: any) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    setError(null);
  };

  const handleSubmit = async () => {
    if (!formData.patientId) {
      setError('Patient is required');
      return;
    }
    if (!formData.doctorId) {
      setError('Doctor is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await onSubmit(formData);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save OPD record');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{mode === 'edit' ? 'Edit OPD Record' : 'Create OPD Record'}</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth required>
                <InputLabel>Patient</InputLabel>
                <Select
                  value={formData.patientId}
                  label="Patient"
                  onChange={handleSelectChange('patientId')}
                  disabled={loadingData}
                >
                  {patients.map((patient) => (
                    <MenuItem key={patient.id} value={patient.id}>
                      {patient.firstName} {patient.lastName} ({patient.uhid})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth required>
                <InputLabel>Doctor</InputLabel>
                <Select
                  value={formData.doctorId}
                  label="Doctor"
                  onChange={handleSelectChange('doctorId')}
                  disabled={loadingData}
                >
                  {doctors.map((doctor) => (
                    <MenuItem key={doctor.id} value={doctor.id}>
                      {doctor.firstName} {doctor.lastName}
                      {doctor.department?.name ? ` - ${doctor.department.name}` : ''}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Chief Complaint"
                value={formData.chiefComplaint}
                onChange={handleChange('chiefComplaint')}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Diagnosis"
                value={formData.diagnosis}
                onChange={handleChange('diagnosis')}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Notes"
                value={formData.notes}
                onChange={handleChange('notes')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="date"
                label="Next Visit Date"
                value={formData.nextVisitDate}
                onChange={handleChange('nextVisitDate')}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select value={formData.status} label="Status" onChange={handleSelectChange('status')}>
                  <MenuItem value="ACTIVE">Active</MenuItem>
                  <MenuItem value="COMPLETED">Completed</MenuItem>
                  <MenuItem value="CANCELLED">Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button variant="contained" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Saving...' : mode === 'edit' ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
