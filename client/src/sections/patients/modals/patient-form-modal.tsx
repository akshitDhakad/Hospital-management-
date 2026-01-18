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

// ----------------------------------------------------------------------

type PatientFormData = {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  mobile: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  bloodGroup?: string;
  idProofType?: string;
  idProofNumber?: string;
  emergencyContactName?: string;
  emergencyContactMobile?: string;
  emergencyContactRelation?: string;
};

type PatientFormModalProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: PatientFormData) => Promise<void>;
  patient?: any; // For edit mode
  mode?: 'create' | 'edit';
};

export function PatientFormModal({ open, onClose, onSubmit, patient, mode = 'create' }: PatientFormModalProps) {
  const [formData, setFormData] = useState<PatientFormData>({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: 'MALE',
    mobile: '',
    email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    bloodGroup: '',
    idProofType: '',
    idProofNumber: '',
    emergencyContactName: '',
    emergencyContactMobile: '',
    emergencyContactRelation: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (patient && mode === 'edit') {
      setFormData({
        firstName: patient.firstName || '',
        lastName: patient.lastName || '',
        dateOfBirth: patient.dateOfBirth ? new Date(patient.dateOfBirth).toISOString().split('T')[0] : '',
        gender: patient.gender || 'MALE',
        mobile: patient.mobile || '',
        email: patient.email || '',
        address: patient.address || '',
        city: patient.city || '',
        state: patient.state || '',
        pincode: patient.pincode || '',
        bloodGroup: patient.bloodGroup || '',
        idProofType: patient.idProofType || '',
        idProofNumber: patient.idProofNumber || '',
        emergencyContactName: patient.emergencyContactName || '',
        emergencyContactMobile: patient.emergencyContactMobile || '',
        emergencyContactRelation: patient.emergencyContactRelation || '',
      });
    } else {
      // Reset form for create mode
      setFormData({
        firstName: '',
        lastName: '',
        dateOfBirth: '',
        gender: 'MALE',
        mobile: '',
        email: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        bloodGroup: '',
        idProofType: '',
        idProofNumber: '',
        emergencyContactName: '',
        emergencyContactMobile: '',
        emergencyContactRelation: '',
      });
    }
    setError(null);
  }, [patient, mode, open]);

  const handleChange = (field: keyof PatientFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    setError(null);
  };

  const handleSelectChange = (field: keyof PatientFormData) => (e: any) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    setError(null);
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.firstName.trim()) {
      setError('First name is required');
      return;
    }
    if (!formData.lastName.trim()) {
      setError('Last name is required');
      return;
    }
    if (!formData.dateOfBirth) {
      setError('Date of birth is required');
      return;
    }
    if (!formData.mobile.trim()) {
      setError('Mobile number is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await onSubmit(formData);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save patient');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{mode === 'edit' ? 'Edit Patient' : 'Add New Patient'}</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                required
                label="First Name"
                value={formData.firstName}
                onChange={handleChange('firstName')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                required
                label="Last Name"
                value={formData.lastName}
                onChange={handleChange('lastName')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                required
                type="date"
                label="Date of Birth"
                value={formData.dateOfBirth}
                onChange={handleChange('dateOfBirth')}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth required>
                <InputLabel>Gender</InputLabel>
                <Select value={formData.gender} label="Gender" onChange={handleSelectChange('gender')}>
                  <MenuItem value="MALE">Male</MenuItem>
                  <MenuItem value="FEMALE">Female</MenuItem>
                  <MenuItem value="OTHER">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                required
                label="Mobile"
                value={formData.mobile}
                onChange={handleChange('mobile')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="email"
                label="Email"
                value={formData.email}
                onChange={handleChange('email')}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Address"
                value={formData.address}
                onChange={handleChange('address')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField fullWidth label="City" value={formData.city} onChange={handleChange('city')} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField fullWidth label="State" value={formData.state} onChange={handleChange('state')} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField fullWidth label="Pincode" value={formData.pincode} onChange={handleChange('pincode')} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel>Blood Group</InputLabel>
                <Select value={formData.bloodGroup} label="Blood Group" onChange={handleSelectChange('bloodGroup')}>
                  <MenuItem value="">None</MenuItem>
                  <MenuItem value="A+">A+</MenuItem>
                  <MenuItem value="A-">A-</MenuItem>
                  <MenuItem value="B+">B+</MenuItem>
                  <MenuItem value="B-">B-</MenuItem>
                  <MenuItem value="AB+">AB+</MenuItem>
                  <MenuItem value="AB-">AB-</MenuItem>
                  <MenuItem value="O+">O+</MenuItem>
                  <MenuItem value="O-">O-</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel>ID Proof Type</InputLabel>
                <Select value={formData.idProofType} label="ID Proof Type" onChange={handleSelectChange('idProofType')}>
                  <MenuItem value="">None</MenuItem>
                  <MenuItem value="AADHAAR">Aadhaar</MenuItem>
                  <MenuItem value="PAN">PAN</MenuItem>
                  <MenuItem value="DRIVING_LICENSE">Driving License</MenuItem>
                  <MenuItem value="PASSPORT">Passport</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="ID Proof Number"
                value={formData.idProofNumber}
                onChange={handleChange('idProofNumber')}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Box sx={{ borderTop: 1, borderColor: 'divider', pt: 2, mt: 1 }}>
                <Typography variant="subtitle2" sx={{ mb: 2 }}>
                  Emergency Contact
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Contact Name"
                value={formData.emergencyContactName}
                onChange={handleChange('emergencyContactName')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Contact Mobile"
                value={formData.emergencyContactMobile}
                onChange={handleChange('emergencyContactMobile')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Relation"
                value={formData.emergencyContactRelation}
                onChange={handleChange('emergencyContactRelation')}
              />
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
