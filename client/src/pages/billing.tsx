import { Container } from '@mui/material';

import { BillingView } from 'src/sections/billing/view';

// ----------------------------------------------------------------------

export default function BillingPage() {
  return (
    <>
      <title>Billing: List | Hospital Management System</title>
      <Container maxWidth="xl">
        <BillingView />
      </Container>
    </>
  );
}
