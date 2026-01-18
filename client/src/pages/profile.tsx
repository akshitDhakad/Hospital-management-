import { CONFIG } from 'src/config-global';

import { ProfileView } from 'src/sections/profile/view';

// ----------------------------------------------------------------------

export default function ProfilePage() {
  return (
    <>
      <title>{`Profile - ${CONFIG.appName}`}</title>
      <ProfileView />
    </>
  );
}
