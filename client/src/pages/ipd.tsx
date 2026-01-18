import { Container } from '@mui/material';

import { IPDView } from 'src/sections/ipd/view';

// ----------------------------------------------------------------------

export default function IPDPage() {
  return (
    <>
      <title>IPD: List | Hospital Management System</title>
      <Container maxWidth="xl">
        <IPDView />
      </Container>
    </>
  );
}
