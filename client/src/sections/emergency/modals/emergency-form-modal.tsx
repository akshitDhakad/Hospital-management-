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

type EmergencyFormData = {
  patientId: string;
  doctorId: string;
  chiefComplaint: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'CANCELLED';
  notes: string;
};

type EmergencyFormModalProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: EmergencyFormData) => Promise<void>;
  record?: any;
  mode?: 'create' | 'edit';
};

export function EmergencyFormModal({
  open,
  onClose,
  onSubmit,
  record,
  mode = 'create',
}: EmergencyFormModalProps) {
  const [formData, setFormData] = useState<EmergencyFormData>({
    patientId: '',
    doctorId: '',
    chiefComplaint: '',
    priority: 'MEDIUM',
    status: 'PENDING',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    if (open) loadData();
  }, [open]);

  useEffect(() => {
    if (record && mode === 'edit') {
      setFormData({
        patientId: record.patientId || '',
        doctorId: record.doctorId || '',
        chiefComplaint: record.chiefComplaint || '',
        priority: record.priority || 'MEDIUM',
        status: record.status || 'PENDING',
        notes: record.notes || '',
      });
    } else {
      setFormData({
        patientId: '',
        doctorId: '',
        chiefComplaint: '',
        priority: 'MEDIUM',
        status: 'PENDING',
        notes: '',
      });
    }
    setError(null);
  }, [record, mode, open]);

  const loadData = async () => {
    setLoadingData(true);
    try {
      const [patientsRes, doctorsData] = await Promise.all([
        api.getPatients(1, 100).catch(() => ({ data: [] })),
        api.getDoctors().catch(() => []),
      ]);
      setPatients(patientsRes.data || []);
      setDoctors(Array.isArray(doctorsData) ? doctorsData : []);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (field: keyof EmergencyFormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    setError(null);
  };

  const handleSelectChange = (field: keyof EmergencyFormData) => (e: any) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    setError(null);
  };

  const handleSubmit = async () => {
    if (!formData.patientId) {
      setError('Patient is required');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await onSubmit(formData);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save emergency request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{mode === 'edit' ? 'Edit Emergency Request' : 'Create Emergency Request'}</DialogTitle>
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
                  disabled={loadingData || mode === 'edit'}
                >
                  {patients.map((p) => (
                    <MenuItem key={p.id} value={p.id}>
                      {p.firstName} {p.lastName} ({p.uhid})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel>Assigned Doctor</InputLabel>
                <Select
                  value={formData.doctorId}
                  label="Assigned Doctor"
                  onChange={handleSelectChange('doctorId')}
                  disabled={loadingData}
                >
                  <MenuItem value="">— None —</MenuItem>
                  {doctors.map((d) => (
                    <MenuItem key={d.id} value={d.id}>
                      {d.firstName} {d.lastName}
                      {d.department?.name ? ` - ${d.department.name}` : ''}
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
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel>Priority</InputLabel>
                <Select value={formData.priority} label="Priority" onChange={handleSelectChange('priority')}>
                  <MenuItem value="CRITICAL">Critical</MenuItem>
                  <MenuItem value="HIGH">High</MenuItem>
                  <MenuItem value="MEDIUM">Medium</MenuItem>
                  <MenuItem value="LOW">Low</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select value={formData.status} label="Status" onChange={handleSelectChange('status')}>
                  <MenuItem value="PENDING">Pending</MenuItem>
                  <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                  <MenuItem value="RESOLVED">Resolved</MenuItem>
                  <MenuItem value="CANCELLED">Cancelled</MenuItem>
                </Select>
              </FormControl>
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
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Saving...' : mode === 'edit' ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
