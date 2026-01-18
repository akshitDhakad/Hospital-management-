import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { useDashboard } from 'src/hooks/use-dashboard';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export function DashboardHeaderStats() {
  const theme = useTheme();
  const { stats, loading } = useDashboard(30000);

  if (loading) {
    return null;
  }

  return (
    <Box
      sx={{
        display: { xs: 'none', md: 'flex' },
        alignItems: 'center',
        gap: { md: 3, lg: 4 },
        px: 2,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Iconify icon="solar:user-bold" width={20} sx={{ color: 'primary.main' }} />
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {stats.totalPatients.toLocaleString()}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
          Patients
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Iconify icon="solar:clipboard-list-bold" width={20} sx={{ color: 'info.main' }} />
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {stats.opdToday}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
          OPD Today
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Iconify icon="solar:hospital-bold" width={20} sx={{ color: 'warning.main' }} />
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {stats.ipdAdmissions}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
          IPD
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Iconify icon="solar:cart-3-bold" width={20} sx={{ color: 'success.main' }} />
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          ₹{stats.todayRevenue.toLocaleString()}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
          Revenue
        </Typography>
      </Box>
    </Box>
  );
}
