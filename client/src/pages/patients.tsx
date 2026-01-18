import { Container } from '@mui/material';

import { PatientsView } from 'src/sections/patients/view';

// ----------------------------------------------------------------------

export default function PatientsPage() {
  return (
    <>
      <title>Patients: List | Hospital Management System</title>
      <Container maxWidth="xl">
        <PatientsView />
      </Container>
    </>
  );
}
