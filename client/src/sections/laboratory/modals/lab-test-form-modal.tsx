import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import InputLabel from '@mui/material/InputLabel';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { api } from 'src/services/api';

// ----------------------------------------------------------------------

type LabTestFormData = {
  patientId: string;
  testId: string;
  requestedBy: string;
};

type LabTestFormModalProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: LabTestFormData) => Promise<void>;
  testRequest?: any;
  mode?: 'create' | 'edit';
};

export function LabTestFormModal({ open, onClose, onSubmit, testRequest, mode = 'create' }: LabTestFormModalProps) {
  const [formData, setFormData] = useState<LabTestFormData>({
    patientId: '',
    testId: '',
    requestedBy: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [patients, setPatients] = useState<any[]>([]);
  const [labTests, setLabTests] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    if (open) {
      loadData();
    }
  }, [open]);

  useEffect(() => {
    if (testRequest && mode === 'edit') {
      setFormData({
        patientId: testRequest.patientId || '',
        testId: testRequest.testId || '',
        requestedBy: testRequest.requestedBy || '',
      });
    } else {
      setFormData({
        patientId: '',
        testId: '',
        requestedBy: '',
      });
    }
    setError(null);
  }, [testRequest, mode, open]);

  const loadData = async () => {
    setLoadingData(true);
    try {
      const [patientsData, testsData, staffData] = await Promise.all([
        api.getPatients(1, 100).catch(() => ({ data: [] })),
        api.getLabTests().catch(() => []),
        api.getStaff().catch(() => []),
      ]);
      setPatients(patientsData.data || []);
      setLabTests(testsData);
      setStaff(staffData);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (field: keyof LabTestFormData) => (e: any) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    setError(null);
  };

  const handleSubmit = async () => {
    if (!formData.patientId) {
      setError('Patient is required');
      return;
    }
    if (!formData.testId) {
      setError('Lab Test is required');
      return;
    }
    if (!formData.requestedBy) {
      setError('Requested By is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await onSubmit(formData);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save lab test request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{mode === 'edit' ? 'Edit Lab Test Request' : 'Create Lab Test Request'}</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}

          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth required>
                <InputLabel>Patient</InputLabel>
                <Select
                  value={formData.patientId}
                  label="Patient"
                  onChange={handleChange('patientId')}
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
            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth required>
                <InputLabel>Lab Test</InputLabel>
                <Select
                  value={formData.testId}
                  label="Lab Test"
                  onChange={handleChange('testId')}
                  disabled={loadingData}
                >
                  {labTests.map((test) => (
                    <MenuItem key={test.id} value={test.id}>
                      {test.testName} - ₹{test.price || 0}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth required>
                <InputLabel>Requested By</InputLabel>
                <Select
                  value={formData.requestedBy}
                  label="Requested By"
                  onChange={handleChange('requestedBy')}
                  disabled={loadingData}
                >
                  {staff.map((s) => (
                    <MenuItem key={s.id} value={s.id}>
                      {s.firstName} {s.lastName} - {s.designation}
                    </MenuItem>
                  ))}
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
