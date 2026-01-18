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

type IPDTableProps = {
  onEdit?: (ipd: any) => void;
  onDelete?: (ipd: any) => void;
};

export function IPDTable({ onEdit, onDelete }: IPDTableProps) {
  const [ipdAdmissions, setIpdAdmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    loadIPDAdmissions();
  }, [page]);

  const loadIPDAdmissions = async () => {
    setLoading(true);
    try {
      const response = await api.getIPDRecords(page, 10);
      setIpdAdmissions(response.data || []);
    } catch (error) {
      console.error('Failed to load IPD admissions:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading && ipdAdmissions.length === 0) {
    return (
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Admission No.</TableCell>
              <TableCell>Patient</TableCell>
              <TableCell>Admission Date</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Bed</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {[1, 2, 3, 4, 5].map((i) => (
              <TableRow key={i}>
                <TableCell>
                  <Skeleton variant="text" width={100} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="text" width={150} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="text" width={100} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="text" width={80} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="text" width={60} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="text" width={80} />
                </TableCell>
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
            <TableCell>Admission No.</TableCell>
            <TableCell>Patient</TableCell>
            <TableCell>Admission Date</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Bed</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {ipdAdmissions.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6}>
                <Box sx={{ py: 8, textAlign: 'center' }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    No IPD admissions found
                  </Typography>
                </Box>
              </TableCell>
            </TableRow>
          ) : (
            ipdAdmissions.map((ipd) => (
              <TableRow key={ipd.id} hover>
                <TableCell>{ipd.admissionNumber}</TableCell>
                <TableCell>
                  {ipd.patient?.firstName} {ipd.patient?.lastName}
                </TableCell>
                <TableCell>
                  {ipd.admissionDate ? new Date(ipd.admissionDate).toLocaleDateString() : '-'}
                </TableCell>
                <TableCell>{ipd.status}</TableCell>
                <TableCell>
                  {ipd.bedAllocations?.[0]?.bed?.bedNumber || '-'}
                </TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => onEdit?.(ipd)} sx={{ mr: 1 }} color="primary">
                    <Iconify icon="solar:pen-bold" />
                  </IconButton>
                  <IconButton size="small" onClick={() => onDelete?.(ipd)} color="error">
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
