import type { IconButtonProps } from '@mui/material/IconButton';

import IconButton from '@mui/material/IconButton';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export type SidebarTogglerProps = IconButtonProps & {
  open?: boolean;
};

/**
 * Button to toggle the desktop sidebar open/closed.
 * Use in header left area; typically visible only from layoutQuery up.
 */
export function SidebarToggler({ open = true, sx, ...other }: SidebarTogglerProps) {
  return (
    <IconButton
      aria-label={open ? 'Close sidebar' : 'Open sidebar'}
      sx={{ mr: 1, ml: -1, ...sx }}
      {...other}
    >
      <Iconify
        icon="custom:menu-duotone"
        width={24}
        sx={!open ? { transform: 'scaleX(-1)' } : undefined}
      />
    </IconButton>
  );
}
