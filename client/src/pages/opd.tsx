import { Container } from '@mui/material';

import { OPDView } from 'src/sections/opd/view';

// ----------------------------------------------------------------------

export default function OPDPage() {
  return (
    <>
      <title>OPD: List | Hospital Management System</title>
      <Container maxWidth="xl">
        <OPDView />
      </Container>
    </>
  );
}
