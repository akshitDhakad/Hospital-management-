import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export function ReportsView() {
  return (
    <Container>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={5}>
        <Typography variant="h4">Reports</Typography>
      </Stack>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Stack spacing={2}>
                <Typography variant="h6">Daily Collection</Typography>
                <Typography variant="body2" color="text.secondary">
                  View daily collection report
                </Typography>
                <Button variant="outlined" startIcon={<Iconify icon="solar:eye-bold" />}>
                  View Report
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Stack spacing={2}>
                <Typography variant="h6">Financial Reports</Typography>
                <Typography variant="body2" color="text.secondary">
                  View financial reports
                </Typography>
                <Button variant="outlined" startIcon={<Iconify icon="solar:eye-bold" />}>
                  View Report
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Stack spacing={2}>
                <Typography variant="h6">Statistics</Typography>
                <Typography variant="body2" color="text.secondary">
                  View system statistics
                </Typography>
                <Button variant="outlined" startIcon={<Iconify icon="solar:eye-bold" />}>
                  View Report
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}
