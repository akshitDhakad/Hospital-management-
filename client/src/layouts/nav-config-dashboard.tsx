import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export type NavItem = {
  title: string;
  path: string;
  icon: React.ReactNode;
  info?: React.ReactNode;
};

export const navData = [
  {
    title: 'Dashboard',
    path: '/',
    icon: <Iconify icon="solar:home-angle-bold-duotone" width={24} />,
  },
  {
    title: 'Patients',
    path: '/patients',
    icon: <Iconify icon="solar:user-bold" width={24} height={24} />,
  },
  {
    title: 'OPD',
    path: '/opd',
    icon: <Iconify icon="solar:clipboard-list-bold" width={24} height={24} />,
  },
  {
    title: 'IPD',
    path: '/ipd',
    icon: <Iconify icon="solar:hospital-bold" width={24} height={24} />,
  },
  {
    title: 'Billing',
    path: '/billing',
    icon: <Iconify icon="solar:cart-3-bold" width={24} height={24} />,
  },
  {
    title: 'Laboratory',
    path: '/laboratory',
    icon: <Iconify icon="solar:test-tube-bold" width={24} height={24} />,
  },
  {
    title: 'Reports',
    path: '/reports',
    icon: <Iconify icon="solar:chart-bold" width={24} height={24} />,
  },
];
