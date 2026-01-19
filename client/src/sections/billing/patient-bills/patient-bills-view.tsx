import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Table from '@mui/material/Table';
import Skeleton from '@mui/material/Skeleton';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import FormControl from '@mui/material/FormControl';
import Autocomplete from '@mui/material/Autocomplete';
import TableContainer from '@mui/material/TableContainer';

import { api } from 'src/services/api';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type Bill = {
  id: string;
  billNumber: string;
  billDate: string;
  type: 'OPD' | 'IPD';
  finalAmount: number;
  paidAmount: number;
  status: string;
  patient?: {
    firstName: string;
    lastName: string;
    uhid: string;
  };
};

export function PatientBillsView() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPatients();
  }, []);

  useEffect(() => {
    if (selectedPatient) {
      loadPatientBills(selectedPatient.id);
    } else {
      setBills([]);
    }
  }, [selectedPatient]);

  const loadPatients = async () => {
    setLoadingPatients(true);
    try {
      const response = await api.getPatients(1, 100);
      setPatients(response.data || []);
    } catch (err: any) {
      console.error('Failed to load patients:', err);
    } finally {
      setLoadingPatients(false);
    }
  };

  const loadPatientBills = async (patientId: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getPatientBills(patientId);
      setBills(data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load bills');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async (billId: string) => {
    try {
      await api.generateBillPDF(billId);
    } catch (err: any) {
      alert(err.message || 'Failed to download PDF');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
      PAID: 'success',
      PENDING: 'warning',
      PARTIAL: 'info',
      CANCELLED: 'error',
    };
    return colors[status] || 'default';
  };

  const totalAmount = bills.reduce((sum, bill) => sum + bill.finalAmount, 0);
  const totalPaid = bills.reduce((sum, bill) => sum + bill.paidAmount, 0);
  const totalPending = totalAmount - totalPaid;

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 3 }}>
        Patient Bills Management
      </Typography>

      <Card sx={{ p: 3, mb: 3 }}>
        <FormControl fullWidth sx={{ mb: 2 }}>
          <Autocomplete
            options={patients}
            getOptionLabel={(option) => `${option.firstName} ${option.lastName} (${option.uhid})`}
            value={selectedPatient}
            onChange={(_, newValue) => setSelectedPatient(newValue)}
            loading={loadingPatients}
            renderInput={(params) => <TextField {...params} label="Select Patient" />}
          />
        </FormControl>

        {selectedPatient && (
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Card variant="outlined" sx={{ p: 2, flex: 1, minWidth: 150 }}>
              <Typography variant="caption" color="text.secondary">
                Total Bills
              </Typography>
              <Typography variant="h6">{bills.length}</Typography>
            </Card>
            <Card variant="outlined" sx={{ p: 2, flex: 1, minWidth: 150 }}>
              <Typography variant="caption" color="text.secondary">
                Total Amount
              </Typography>
              <Typography variant="h6">₹{totalAmount.toFixed(2)}</Typography>
            </Card>
            <Card variant="outlined" sx={{ p: 2, flex: 1, minWidth: 150 }}>
              <Typography variant="caption" color="text.secondary">
                Total Paid
              </Typography>
              <Typography variant="h6" color="success.main">
                ₹{totalPaid.toFixed(2)}
              </Typography>
            </Card>
            <Card variant="outlined" sx={{ p: 2, flex: 1, minWidth: 150 }}>
              <Typography variant="caption" color="text.secondary">
                Pending
              </Typography>
              <Typography variant="h6" color="warning.main">
                ₹{totalPending.toFixed(2)}
              </Typography>
            </Card>
          </Box>
        )}
      </Card>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading && bills.length === 0 ? (
        <Box>
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} variant="rectangular" height={60} sx={{ mb: 2 }} />
          ))}
        </Box>
      ) : selectedPatient && bills.length > 0 ? (
        <Card>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Bill Number</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Paid</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {bills.map((bill) => (
                  <TableRow key={bill.id} hover>
                    <TableCell>{bill.billNumber}</TableCell>
                    <TableCell>{new Date(bill.billDate).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Chip label={bill.type} size="small" color={bill.type === 'OPD' ? 'primary' : 'secondary'} />
                    </TableCell>
                    <TableCell>₹{bill.finalAmount.toFixed(2)}</TableCell>
                    <TableCell>₹{bill.paidAmount.toFixed(2)}</TableCell>
                    <TableCell>
                      <Chip label={bill.status} size="small" color={getStatusColor(bill.status)} />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => handleDownloadPDF(bill.id)} color="primary">
                        <Iconify icon="solar:share-bold" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      ) : selectedPatient ? (
        <Alert severity="info">No bills found for this patient</Alert>
      ) : (
        <Alert severity="info">Please select a patient to view bills</Alert>
      )}
    </Box>
  );
}
