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
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { api } from 'src/services/api';

// ----------------------------------------------------------------------

type IPDFormData = {
  patientId: string;
  admissionType: 'EMERGENCY' | 'ROUTINE';
  chiefComplaint?: string;
  diagnosis?: string;
  relativeName?: string;
  relativeMobile?: string;
  relativeRelation?: string;
  status: 'ADMITTED' | 'DISCHARGED' | 'TRANSFERRED';
};

type IPDFormModalProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: IPDFormData) => Promise<void>;
  ipdAdmission?: any;
  mode?: 'create' | 'edit';
};

export function IPDFormModal({ open, onClose, onSubmit, ipdAdmission, mode = 'create' }: IPDFormModalProps) {
  const [formData, setFormData] = useState<IPDFormData>({
    patientId: '',
    admissionType: 'ROUTINE',
    chiefComplaint: '',
    diagnosis: '',
    relativeName: '',
    relativeMobile: '',
    relativeRelation: '',
    status: 'ADMITTED',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [patients, setPatients] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    if (open) {
      loadPatients();
    }
  }, [open]);

  useEffect(() => {
    if (ipdAdmission && mode === 'edit') {
      setFormData({
        patientId: ipdAdmission.patientId || '',
        admissionType: ipdAdmission.admissionType || 'ROUTINE',
        chiefComplaint: ipdAdmission.chiefComplaint || '',
        diagnosis: ipdAdmission.diagnosis || '',
        relativeName: ipdAdmission.relativeName || '',
        relativeMobile: ipdAdmission.relativeMobile || '',
        relativeRelation: ipdAdmission.relativeRelation || '',
        status: ipdAdmission.status || 'ADMITTED',
      });
    } else {
      setFormData({
        patientId: '',
        admissionType: 'ROUTINE',
        chiefComplaint: '',
        diagnosis: '',
        relativeName: '',
        relativeMobile: '',
        relativeRelation: '',
        status: 'ADMITTED',
      });
    }
    setError(null);
  }, [ipdAdmission, mode, open]);

  const loadPatients = async () => {
    setLoadingData(true);
    try {
      const patientsData = await api.getPatients(1, 100).catch(() => ({ data: [] }));
      setPatients(patientsData.data || []);
    } catch (err) {
      console.error('Failed to load patients:', err);
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (field: keyof IPDFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    setError(null);
  };

  const handleSelectChange = (field: keyof IPDFormData) => (e: any) => {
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
      setError(err.message || 'Failed to save IPD admission');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{mode === 'edit' ? 'Edit IPD Admission' : 'Create IPD Admission'}</DialogTitle>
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
                <InputLabel>Admission Type</InputLabel>
                <Select value={formData.admissionType} label="Admission Type" onChange={handleSelectChange('admissionType')}>
                  <MenuItem value="ROUTINE">Routine</MenuItem>
                  <MenuItem value="EMERGENCY">Emergency</MenuItem>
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
              <Box sx={{ borderTop: 1, borderColor: 'divider', pt: 2, mt: 1 }}>
                <Typography variant="subtitle2" sx={{ mb: 2 }}>
                  Relative Information
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Relative Name"
                value={formData.relativeName}
                onChange={handleChange('relativeName')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Relative Mobile"
                value={formData.relativeMobile}
                onChange={handleChange('relativeMobile')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Relation"
                value={formData.relativeRelation}
                onChange={handleChange('relativeRelation')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select value={formData.status} label="Status" onChange={handleSelectChange('status')}>
                  <MenuItem value="ADMITTED">Admitted</MenuItem>
                  <MenuItem value="DISCHARGED">Discharged</MenuItem>
                  <MenuItem value="TRANSFERRED">Transferred</MenuItem>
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
