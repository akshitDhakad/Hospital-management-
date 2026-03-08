import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableRow from '@mui/material/TableRow';
import Skeleton from '@mui/material/Skeleton';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import TableContainer from '@mui/material/TableContainer';

import { api } from 'src/services/api';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

const PRIORITY_LABELS: Record<string, string> = {
  CRITICAL: 'Critical',
  HIGH: 'High',
  MEDIUM: 'Medium',
  LOW: 'Low',
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  CANCELLED: 'Cancelled',
};

type EmergencyTableProps = {
  refreshKey?: number;
  filters?: { status?: string; priority?: string };
  onEdit?: (record: any) => void;
  onDelete?: (record: any) => void;
};

export function EmergencyTable({ refreshKey = 0, filters, onEdit, onDelete }: EmergencyTableProps) {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    loadRecords();
  }, [page, refreshKey, filters?.status, filters?.priority]);

  const loadRecords = async () => {
    setLoading(true);
    try {
      const response = await api.getEmergencyRequests(page, 10, filters);
      setRecords(response.data || []);
    } catch (error) {
      console.error('Failed to load emergency requests:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading && records.length === 0) {
    return (
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Patient</TableCell>
              <TableCell>Doctor</TableCell>
              <TableCell>Chief Complaint</TableCell>
              <TableCell>Priority</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Created</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {[1, 2, 3, 4, 5].map((i) => (
              <TableRow key={i}>
                <TableCell><Skeleton variant="text" width={120} /></TableCell>
                <TableCell><Skeleton variant="text" width={100} /></TableCell>
                <TableCell><Skeleton variant="text" width={150} /></TableCell>
                <TableCell><Skeleton variant="text" width={70} /></TableCell>
                <TableCell><Skeleton variant="text" width={80} /></TableCell>
                <TableCell><Skeleton variant="text" width={90} /></TableCell>
                <TableCell><Skeleton variant="text" width={80} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  }

  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Patient</TableCell>
            <TableCell>Doctor</TableCell>
            <TableCell>Chief Complaint</TableCell>
            <TableCell>Priority</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Created</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {records.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7}>
                <Box sx={{ py: 8, textAlign: 'center' }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    No emergency requests found
                  </Typography>
                </Box>
              </TableCell>
            </TableRow>
          ) : (
            records.map((row) => (
              <TableRow key={row.id} hover>
                <TableCell>
                  {row.patient?.firstName} {row.patient?.lastName}
                  {row.patient?.uhid ? ` (${row.patient.uhid})` : ''}
                </TableCell>
                <TableCell>
                  {row.doctor
                    ? `${row.doctor.firstName} ${row.doctor.lastName}`
                    : '—'}
                </TableCell>
                <TableCell sx={{ maxWidth: 200 }}>
                  <Typography variant="body2" noWrap>
                    {row.chiefComplaint || '—'}
                  </Typography>
                </TableCell>
                <TableCell>{PRIORITY_LABELS[row.priority] ?? row.priority}</TableCell>
                <TableCell>{STATUS_LABELS[row.status] ?? row.status}</TableCell>
                <TableCell>
                  {row.createdAt ? new Date(row.createdAt).toLocaleString() : '—'}
                </TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => onEdit?.(row)} sx={{ mr: 1 }} color="primary">
                    <Iconify icon="solar:pen-bold" />
                  </IconButton>
                  <IconButton size="small" onClick={() => onDelete?.(row)} color="error">
                    <Iconify icon="solar:trash-bin-trash-bold" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
