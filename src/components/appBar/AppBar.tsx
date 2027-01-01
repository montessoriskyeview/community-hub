import { Box, styled } from '@mui/material';
import MuiAppBar, { AppBarProps as MuiAppBarProps } from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import { Typography } from '../shared/Typography';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import { useState, useRef, useEffect } from 'react';
import { DrawerContent } from './DrawerContent';
import { Button } from '@mui/material';
import { Link } from 'react-router-dom';
import { FormActionButton } from '../shared/FormActionButton';
import { handleInPageHashClick } from '../shared/formAction';
import {
  BOOK_TOUR_ITEM,
  PRIMARY_NAVIGATION_ITEMS,
} from '../../i18n/site/navigation';
import { organizationName } from '../../config/publicCopy';
import logo from '../../resources/images/location/logo.webp';

const drawerWidth = 240;

interface AppBarProps extends MuiAppBarProps {
  open?: boolean;
}

export const StyledAppBar = styled(MuiAppBar, {
  shouldForwardProp: prop => prop !== 'open',
})<AppBarProps>(({ theme, open }) => ({
  backgroundColor: 'var(--header-background)',
  color: 'var(--color-text)',
  boxShadow: 'none',
  borderBottom: '1px solid var(--color-decorative-1)',
  borderRadius: 0,
  transition: theme.transitions.create(['margin', 'width'], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    width: `calc(100% - ${drawerWidth}px)`,
    marginRight: `${drawerWidth}px`,
    transition: theme.transitions.create(['margin', 'width'], {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

export const AppBar = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const handleDrawerOpen = () => {
    setDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
    // Return focus to menu button when drawer closes
    setTimeout(() => {
      menuButtonRef.current?.focus();
    }, 100);
  };

  // Handle escape key to close drawer
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && drawerOpen) {
        handleDrawerClose();
      }
    };

    if (drawerOpen) {
      document.addEventListener('keydown', handleEscapeKey);
      // Prevent body scroll when drawer is open
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.removeEventListener('keydown', handleEscapeKey);
      document.body.style.overflow = 'unset';
    };
  }, [drawerOpen]);

  return (
    <StyledAppBar
      open={drawerOpen}
      component="header"
      role="banner"
      aria-label="Main navigation"
    >
      <Toolbar sx={{ gap: 1 }}>
        <Box
          component="div"
          sx={{
            display: 'flex',
            alignItems: 'center',
            minHeight: 56,
            flexGrow: 1,
            minWidth: 0,
          }}
        >
          <Link
            to="/"
            style={{
              textDecoration: 'none',
              color: 'inherit',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <img
              className="site-logo"
              src={logo}
              alt=""
              width={250}
              height={264}
            />
            <Typography
              variant="h6"
              component="span"
              sx={{
                fontWeight: 700,
                color: 'var(--text-dark)',
                fontFamily: 'var(--font-primary)',
                fontSize: { xs: '0.95rem', md: '1rem' },
                whiteSpace: { xs: 'normal', md: 'nowrap' },
                lineHeight: 1.2,
                marginBottom: 0
              }}
            >
              {organizationName}
            </Typography>
          </Link>
        </Box>
        <Box
          component="nav"
          aria-label="Main"
          sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1 }}
        >
          {PRIMARY_NAVIGATION_ITEMS.map(item => (
            <Button
              key={item.key}
              component={Link}
              to={item.path}
              onClick={handleInPageHashClick(item.path)}
              sx={{
                minHeight: 44,
                color: 'var(--color-text)',
                fontFamily: 'var(--font-primary)',
                textDecoration: 'none',
                '&:hover, &:focus-visible': { textDecoration: 'underline' },
              }}
            >
              {item.text}
            </Button>
          ))}
          <FormActionButton to={BOOK_TOUR_ITEM.path} ctaLocation="header">
            {BOOK_TOUR_ITEM.text}
          </FormActionButton>
        </Box>
        <IconButton
          ref={menuButtonRef}
          color="inherit"
          aria-label="Open navigation menu"
          aria-expanded={drawerOpen}
          aria-controls="navigation-drawer"
          aria-haspopup="true"
          onClick={handleDrawerOpen}
          edge="end"
          sx={{
            display: { xs: 'inline-flex', md: 'none' },
            flexShrink: 0,
            minWidth: 44,
            minHeight: 44,
            ...(drawerOpen && { display: 'none' }),
            color: 'var(--text-dark)',
            '&:hover': {
              backgroundColor: 'var(--light-gray)',
            },
          }}
        >
          <MenuIcon />
        </IconButton>
        <DrawerContent
          open={drawerOpen}
          handleDrawerClose={handleDrawerClose}
        />
      </Toolbar>
    </StyledAppBar>
  );
};
