import { Container } from '@mui/material';

import { EmergencyView } from 'src/sections/emergency/view';

// ----------------------------------------------------------------------

export default function EmergencyPage() {
  return (
    <>
      <title>Emergency | Hospital Management System</title>
      <Container maxWidth="xl">
        <EmergencyView />
      </Container>
    </>
  );
}
