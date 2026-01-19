import { useSettings } from 'src/contexts/settings-context';

import { AdminView } from '../sections/admin/view';

// ----------------------------------------------------------------------

export default function AdminPage() {
  const { hospitalName } = useSettings();
  return (
    <>
      <title>{`Admin - ${hospitalName}`}</title>
      <AdminView />
    </>
  );
}
