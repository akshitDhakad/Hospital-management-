import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Alert from '@mui/material/Alert';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import InputLabel from '@mui/material/InputLabel';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { api } from 'src/services/api';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type BillItem = {
  itemType: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  description?: string;
};

type BillingFormData = {
  type: 'OPD' | 'IPD';
  opdRecordId?: string;
  ipdAdmissionId?: string;
  items: BillItem[];
  discount: number;
  taxRate: number;
};

type BillingFormModalProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: BillingFormData) => Promise<void>;
  bill?: any;
  mode?: 'create' | 'edit';
};

export function BillingFormModal({ open, onClose, onSubmit, bill, mode = 'create' }: BillingFormModalProps) {
  const [formData, setFormData] = useState<BillingFormData>({
    type: 'OPD',
    opdRecordId: '',
    ipdAdmissionId: '',
    items: [],
    discount: 0,
    taxRate: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [opdRecords, setOpdRecords] = useState<any[]>([]);
  const [ipdAdmissions, setIpdAdmissions] = useState<any[]>([]);
  const [newItem, setNewItem] = useState<BillItem>({
    itemType: 'CONSULTATION',
    itemName: '',
    quantity: 1,
    unitPrice: 0,
    totalPrice: 0,
    description: '',
  });

  useEffect(() => {
    if (open) {
      loadData();
    }
  }, [open, formData.type]);

  const loadData = async () => {
    try {
      if (formData.type === 'OPD') {
        const opdData = await api.getOPDRecords(1, 100).catch(() => ({ data: [] }));
        setOpdRecords(opdData.data || []);
      } else {
        const ipdData = await api.getIPDRecords(1, 100).catch(() => ({ data: [] }));
        setIpdAdmissions(ipdData.data || []);
      }
    } catch (err) {
      console.error('Failed to load data:', err);
    }
  };

  const handleAddItem = () => {
    if (!newItem.itemName || newItem.unitPrice <= 0) {
      setError('Please fill in item name and unit price');
      return;
    }
    const totalPrice = newItem.quantity * newItem.unitPrice;
    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, { ...newItem, totalPrice }],
    }));
    setNewItem({
      itemType: 'CONSULTATION',
      itemName: '',
      quantity: 1,
      unitPrice: 0,
      totalPrice: 0,
      description: '',
    });
    setError(null);
  };

  const handleRemoveItem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const calculateTotal = () => {
    const subtotal = formData.items.reduce((sum, item) => sum + item.totalPrice, 0);
    const discountAmount = (subtotal * formData.discount) / 100;
    const afterDiscount = subtotal - discountAmount;
    const taxAmount = (afterDiscount * formData.taxRate) / 100;
    return {
      subtotal,
      discountAmount,
      afterDiscount,
      taxAmount,
      total: afterDiscount + taxAmount,
    };
  };

  const handleSubmit = async () => {
    if (formData.type === 'OPD' && !formData.opdRecordId) {
      setError('OPD Record is required');
      return;
    }
    if (formData.type === 'IPD' && !formData.ipdAdmissionId) {
      setError('IPD Admission is required');
      return;
    }
    if (formData.items.length === 0) {
      setError('At least one bill item is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await onSubmit(formData);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save bill');
    } finally {
      setLoading(false);
    }
  };

  const totals = calculateTotal();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>{mode === 'edit' ? 'Edit Bill' : 'Create Bill'}</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth required>
                <InputLabel>Bill Type</InputLabel>
                <Select
                  value={formData.type}
                  label="Bill Type"
                  onChange={(e) => {
                    setFormData((prev) => ({
                      ...prev,
                      type: e.target.value as 'OPD' | 'IPD',
                      opdRecordId: '',
                      ipdAdmissionId: '',
                    }));
                  }}
                >
                  <MenuItem value="OPD">OPD</MenuItem>
                  <MenuItem value="IPD">IPD</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth required>
                <InputLabel>{formData.type === 'OPD' ? 'OPD Record' : 'IPD Admission'}</InputLabel>
                <Select
                  value={formData.type === 'OPD' ? formData.opdRecordId : formData.ipdAdmissionId}
                  label={formData.type === 'OPD' ? 'OPD Record' : 'IPD Admission'}
                  onChange={(e) => {
                    if (formData.type === 'OPD') {
                      setFormData((prev) => ({ ...prev, opdRecordId: e.target.value }));
                    } else {
                      setFormData((prev) => ({ ...prev, ipdAdmissionId: e.target.value }));
                    }
                  }}
                >
                  {formData.type === 'OPD'
                    ? opdRecords.map((record) => (
                        <MenuItem key={record.id} value={record.id}>
                          {record.patient?.firstName} {record.patient?.lastName} - {record.tokenNumber}
                        </MenuItem>
                      ))
                    : ipdAdmissions.map((admission) => (
                        <MenuItem key={admission.id} value={admission.id}>
                          {admission.patient?.firstName} {admission.lastName} - {admission.admissionNumber}
                        </MenuItem>
                      ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box sx={{ borderTop: 1, borderColor: 'divider', pt: 2, mt: 1 }}>
                <Typography variant="subtitle2" sx={{ mb: 2 }}>
                  Bill Items
                </Typography>
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Item Type</InputLabel>
                      <Select
                        value={newItem.itemType}
                        label="Item Type"
                        onChange={(e) => setNewItem((prev) => ({ ...prev, itemType: e.target.value }))}
                      >
                        <MenuItem value="CONSULTATION">Consultation</MenuItem>
                        <MenuItem value="LAB_TEST">Lab Test</MenuItem>
                        <MenuItem value="MEDICINE">Medicine</MenuItem>
                        <MenuItem value="PROCEDURE">Procedure</MenuItem>
                        <MenuItem value="ROOM_CHARGE">Room Charge</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Item Name"
                      value={newItem.itemName}
                      onChange={(e) => setNewItem((prev) => ({ ...prev, itemName: e.target.value }))}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 2 }}>
                    <TextField
                      fullWidth
                      size="small"
                      type="number"
                      label="Quantity"
                      value={newItem.quantity}
                      onChange={(e) =>
                        setNewItem((prev) => ({
                          ...prev,
                          quantity: Number(e.target.value),
                          totalPrice: Number(e.target.value) * prev.unitPrice,
                        }))
                      }
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 2 }}>
                    <TextField
                      fullWidth
                      size="small"
                      type="number"
                      label="Unit Price"
                      value={newItem.unitPrice}
                      onChange={(e) =>
                        setNewItem((prev) => ({
                          ...prev,
                          unitPrice: Number(e.target.value),
                          totalPrice: prev.quantity * Number(e.target.value),
                        }))
                      }
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 2 }}>
                    <Button fullWidth variant="outlined" onClick={handleAddItem} size="small">
                      Add Item
                    </Button>
                  </Grid>
                </Grid>

                {formData.items.length > 0 && (
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Type</TableCell>
                        <TableCell>Name</TableCell>
                        <TableCell>Qty</TableCell>
                        <TableCell>Unit Price</TableCell>
                        <TableCell>Total</TableCell>
                        <TableCell>Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {formData.items.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>{item.itemType}</TableCell>
                          <TableCell>{item.itemName}</TableCell>
                          <TableCell>{item.quantity}</TableCell>
                          <TableCell>₹{item.unitPrice}</TableCell>
                          <TableCell>₹{item.totalPrice}</TableCell>
                          <TableCell>
                            <IconButton size="small" onClick={() => handleRemoveItem(index)} color="error">
                              <Iconify icon="solar:trash-bin-trash-bold" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </Box>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="Discount (%)"
                value={formData.discount}
                onChange={(e) => setFormData((prev) => ({ ...prev, discount: Number(e.target.value) }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="Tax Rate (%)"
                value={formData.taxRate}
                onChange={(e) => setFormData((prev) => ({ ...prev, taxRate: Number(e.target.value) }))}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box sx={{ borderTop: 1, borderColor: 'divider', pt: 2, mt: 1 }}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="body2">Subtotal:</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }} sx={{ textAlign: 'right' }}>
                    <Typography variant="body2">₹{totals.subtotal.toFixed(2)}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="body2">Discount:</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }} sx={{ textAlign: 'right' }}>
                    <Typography variant="body2">-₹{totals.discountAmount.toFixed(2)}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="body2">Tax:</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }} sx={{ textAlign: 'right' }}>
                    <Typography variant="body2">₹{totals.taxAmount.toFixed(2)}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="h6">Total:</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }} sx={{ textAlign: 'right' }}>
                    <Typography variant="h6">₹{totals.total.toFixed(2)}</Typography>
                  </Grid>
                </Grid>
              </Box>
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
