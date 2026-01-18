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

type OPDTableProps = {
  onEdit?: (opd: any) => void;
  onDelete?: (opd: any) => void;
};

export function OPDTable({ onEdit, onDelete }: OPDTableProps) {
  const [opdRecords, setOpdRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    loadOPDRecords();
  }, [page]);

  const loadOPDRecords = async () => {
    setLoading(true);
    try {
      const response = await api.getOPDRecords(page, 10);
      setOpdRecords(response.data || []);
    } catch (error) {
      console.error('Failed to load OPD records:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading && opdRecords.length === 0) {
    return (
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Token</TableCell>
              <TableCell>Patient</TableCell>
              <TableCell>Doctor</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {[1, 2, 3, 4, 5].map((i) => (
              <TableRow key={i}>
                <TableCell>
                  <Skeleton variant="text" width={60} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="text" width={150} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="text" width={120} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="text" width={100} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="text" width={80} />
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
            <TableCell>Token</TableCell>
            <TableCell>Patient</TableCell>
            <TableCell>Doctor</TableCell>
            <TableCell>Date</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {opdRecords.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6}>
                <Box sx={{ py: 8, textAlign: 'center' }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    No OPD records found
                  </Typography>
                </Box>
              </TableCell>
            </TableRow>
          ) : (
            opdRecords.map((opd) => (
              <TableRow key={opd.id} hover>
                <TableCell>#{opd.tokenNumber}</TableCell>
                <TableCell>
                  {opd.patient?.firstName} {opd.patient?.lastName}
                </TableCell>
                <TableCell>
                  {opd.doctor?.firstName} {opd.doctor?.lastName}
                </TableCell>
                <TableCell>
                  {opd.consultationDate ? new Date(opd.consultationDate).toLocaleDateString() : '-'}
                </TableCell>
                <TableCell>{opd.status}</TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => onEdit?.(opd)} sx={{ mr: 1 }} color="primary">
                    <Iconify icon="solar:pen-bold" />
                  </IconButton>
                  <IconButton size="small" onClick={() => onDelete?.(opd)} color="error">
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
