import 'src/global.css';

import { useNavigate } from 'react-router';
import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Fab from '@mui/material/Fab';
import Menu from '@mui/material/Menu';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import ListItemButton from '@mui/material/ListItemButton';

import { usePathname } from 'src/routes/hooks';

import { ThemeProvider } from 'src/theme/theme-provider';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

const QUICK_ACTIONS = [
  { label: 'Chat', path: '/chat', icon: 'solar:chat-round-dots-bold' },
  { label: 'Emergency', path: '/emergency', icon: 'solar:bell-bing-bold-duotone' },
  { label: 'OPD', path: '/opd', icon: 'solar:clipboard-list-bold' },
  { label: 'IPD', path: '/ipd', icon: 'solar:hospital-bold' },
] as const;

// ----------------------------------------------------------------------

type AppProps = {
  children: React.ReactNode;
};

export default function App({ children }: AppProps) {
  useScrollToTop();
  const navigate = useNavigate();
  const pathname = usePathname();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleAction = (path: string) => {
    navigate(path);
    handleClose();
  };

  return (
    <ThemeProvider>
      {children}
      <Box
        sx={{
          position: 'fixed',
          right: 20,
          bottom: 20,
          zIndex: 9,
        }}
      >
        <Fab
          size="medium"
          aria-label="Quick actions"
          aria-controls={open ? 'quick-actions-menu' : undefined}
          aria-haspopup="true"
          aria-expanded={open ? 'true' : undefined}
          onClick={handleOpen}
          sx={{
            width: 48,
            height: 48,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            '&:hover': { bgcolor: 'primary.dark' },
          }}
        >
          <Iconify width={24} icon="eva:more-vertical-fill" />
        </Fab>
        <Menu
          id="quick-actions-menu"
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
          transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          slotProps={{ paper: { sx: { minWidth: 180 } } }}
        >
          <List dense disablePadding>
            {QUICK_ACTIONS.map(({ label, path, icon }) => (
              <ListItem key={path} disablePadding>
                <ListItemButton onClick={() => handleAction(path)} selected={pathname === path || pathname.startsWith(`${path}/`)}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <Iconify icon={icon} width={22} />
                  </ListItemIcon>
                  <ListItemText primary={label} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Menu>
      </Box>
    </ThemeProvider>
  );
}

// ----------------------------------------------------------------------

function useScrollToTop() {
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
