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

type LaboratoryTableProps = {
  onEdit?: (test: any) => void;
  onDelete?: (test: any) => void;
};

export function LaboratoryTable({ onEdit, onDelete }: LaboratoryTableProps) {
  const [testRequests, setTestRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTestRequests();
  }, []);

  const loadTestRequests = async () => {
    setLoading(true);
    try {
      // Note: This endpoint may need to be created on the backend
      // For now, we'll use a placeholder
      const response = await api.getLabRequests().catch(() => []);
      setTestRequests(Array.isArray(response) ? response : []);
    } catch (error) {
      console.error('Failed to load test requests:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading && testRequests.length === 0) {
    return (
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Request Date</TableCell>
              <TableCell>Test</TableCell>
              <TableCell>Patient</TableCell>
              <TableCell>Status</TableCell>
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
                  <Skeleton variant="text" width={150} />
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
            <TableCell>Request Date</TableCell>
            <TableCell>Test</TableCell>
            <TableCell>Patient</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {testRequests.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5}>
                <Box sx={{ py: 8, textAlign: 'center' }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    No test requests found
                  </Typography>
                </Box>
              </TableCell>
            </TableRow>
          ) : (
            testRequests.map((request) => (
              <TableRow key={request.id} hover>
                <TableCell>
                  {request.requestDate ? new Date(request.requestDate).toLocaleDateString() : '-'}
                </TableCell>
                <TableCell>{request.test?.testName || '-'}</TableCell>
                <TableCell>
                  {request.patient?.firstName} {request.patient?.lastName}
                </TableCell>
                <TableCell>{request.status || 'PENDING'}</TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => onEdit?.(request)} sx={{ mr: 1 }} color="primary">
                    <Iconify icon="solar:pen-bold" />
                  </IconButton>
                  <IconButton size="small" onClick={() => onDelete?.(request)} color="error">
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
