import { Container } from '@mui/material';

import { ReportsView } from 'src/sections/reports/view';

// ----------------------------------------------------------------------

export default function ReportsPage() {
  return (
    <>
      <title>Reports: List | Hospital Management System</title>
      <Container maxWidth="xl">
        <ReportsView />
      </Container>
    </>
  );
}
