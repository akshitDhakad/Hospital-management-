import type { Theme, SxProps, Breakpoint } from '@mui/material/styles';

import { useEffect } from 'react';
import { varAlpha } from 'minimal-shared/utils';

import Box from '@mui/material/Box';
import ListItem from '@mui/material/ListItem';
import { useTheme } from '@mui/material/styles';
import ListItemButton from '@mui/material/ListItemButton';
import Drawer, { drawerClasses } from '@mui/material/Drawer';

import { usePathname } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { Logo } from 'src/components/logo';
import { Scrollbar } from 'src/components/scrollbar';

import { WorkspacesPopover } from '../components/workspaces-popover';

import type { NavItem } from '../nav-config-dashboard';
import type { WorkspacesPopoverProps } from '../components/workspaces-popover';

// ----------------------------------------------------------------------

export type NavContentProps = {
  data: NavItem[];
  slots?: {
    topArea?: React.ReactNode;
    bottomArea?: React.ReactNode;
  };
  workspaces: WorkspacesPopoverProps['data'];
  /** When true, only icons are shown (narrow sidebar). */
  collapsed?: boolean;
  sx?: SxProps<Theme>;
};

export function NavDesktop({
  sx,
  data,
  slots,
  open = true,
  workspaces,
  layoutQuery,
}: NavContentProps & { layoutQuery: Breakpoint; open?: boolean }) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        pt: 2.5,
        top: 0,
        left: 0,
        height: 1,
        display: 'none',
        position: 'fixed',
        flexDirection: 'column',
        zIndex: 'var(--layout-nav-zIndex)',
        borderRight: `1px solid ${varAlpha(theme.vars.palette.grey['500Channel'], 0.12)}`,
        transition: theme.transitions.create(['width', 'padding-left', 'padding-right'], {
          easing: 'var(--layout-transition-easing, ease-in-out)',
          duration: 'var(--layout-transition-duration, 200ms)',
        }),
        [theme.breakpoints.up(layoutQuery)]: {
          display: 'flex',
          width: open ? 'var(--layout-nav-vertical-width)' : 'var(--layout-nav-vertical-width-collapsed)',
          px: open ? 2.5 : 1,
        },
        ...sx,
      }}
    >
      <NavContent
        data={data}
        slots={slots}
        workspaces={workspaces}
        collapsed={!open}
      />
    </Box>
  );
}

// ----------------------------------------------------------------------

export function NavMobile({
  sx,
  data,
  open,
  slots,
  onClose,
  workspaces,
}: NavContentProps & { open: boolean; onClose: () => void }) {
  const pathname = usePathname();

  useEffect(() => {
    if (open) {
      onClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <Drawer
      open={open}
      onClose={onClose}
      sx={{
        [`& .${drawerClasses.paper}`]: {
          pt: 2.5,
          px: 2.5,
          overflow: 'unset',
          width: 'var(--layout-nav-mobile-width)',
          ...sx,
        },
      }}
    >
      <NavContent data={data} slots={slots} workspaces={workspaces} />
    </Drawer>
  );
}

// ----------------------------------------------------------------------

export function NavContent({ data, slots, workspaces, collapsed, sx }: NavContentProps) {
  const pathname = usePathname();

  return (
    <>
      <Logo
        sx={{
          width: collapsed ? 40 : 160,
          height: collapsed ? 40 : 64,
          minWidth: collapsed ? 40 : undefined,
        }}
      />

      {!collapsed && slots?.topArea}

      <WorkspacesPopover data={workspaces} collapsed={collapsed} sx={{ my: collapsed ? 1 : 2 }} />

      <Scrollbar fillContent>
        <Box
          component="nav"
          sx={[
            {
              display: 'flex',
              flex: '1 1 auto',
              flexDirection: 'column',
            },
            ...(Array.isArray(sx) ? sx : [sx]),
          ]}
        >
          <Box
            component="ul"
            sx={{
              gap: 0.5,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {data.map((item) => {
              const isActived = item.path === pathname;

              return (
                <ListItem disableGutters disablePadding key={item.title}>
                  <ListItemButton
                    disableGutters
                    component={RouterLink}
                    href={item.path}
                    title={collapsed ? item.title : undefined}
                    sx={[
                      (theme) => ({
                        pl: collapsed ? 0 : 2,
                        py: 1,
                        gap: collapsed ? 0 : 2,
                        pr: collapsed ? 0 : 1.5,
                        justifyContent: collapsed ? 'center' : 'flex-start',
                        borderRadius: 0.75,
                        typography: 'body2',
                        fontWeight: 'fontWeightMedium',
                        color: theme.vars.palette.text.secondary,
                        minHeight: 44,
                        ...(isActived && {
                          fontWeight: 'fontWeightSemiBold',
                          color: theme.vars.palette.primary.main,
                          bgcolor: varAlpha(theme.vars.palette.primary.mainChannel, 0.08),
                          '&:hover': {
                            bgcolor: varAlpha(theme.vars.palette.primary.mainChannel, 0.16),
                          },
                        }),
                      }),
                    ]}
                  >
                    <Box component="span" sx={{ width: 24, height: 24, flexShrink: 0 }}>
                      {item.icon}
                    </Box>

                    {!collapsed && (
                      <>
                        <Box component="span" sx={{ flexGrow: 1 }}>
                          {item.title}
                        </Box>
                        {item.info && item.info}
                      </>
                    )}
                  </ListItemButton>
                </ListItem>
              );
            })}
          </Box>
        </Box>
      </Scrollbar>

      {!collapsed && slots?.bottomArea}
    </>
  );
}
