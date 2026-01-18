import { Container } from '@mui/material';

import { LaboratoryView } from 'src/sections/laboratory/view';

// ----------------------------------------------------------------------

export default function LaboratoryPage() {
  return (
    <>
      <title>Laboratory: List | Hospital Management System</title>
      <Container maxWidth="xl">
        <LaboratoryView />
      </Container>
    </>
  );
}
