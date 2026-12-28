'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  IconButton,
  Avatar,
  Badge,
  Menu,
  MenuItem,
  Divider,
  Chip,
  useScrollTrigger,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import { useAuth } from '@/context/AuthContext';
import { useRecibos } from '@/context/RecibosContext';
import { PERMANENT_NAV_QUERY } from './Sidebar';

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { noLeidas } = useRecibos();
  const [anchorEl, setAnchorEl] = useState(null);
  const isScrolled = useScrollTrigger({ disableHysteresis: true, threshold: 4 });

  const initials = user
    ? `${user.nombres?.[0] || ''}${user.apellidos?.[0] || ''}`.toUpperCase()
    : 'AD';
  const fullName = user ? `${user.nombres} ${user.apellidos}` : 'Cargando...';

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        width: '100%',
        ml: 0,
        bgcolor: isScrolled ? '#FFFFFF' : 'transparent',
        backgroundImage: 'none',
        borderBottom: isScrolled ? '1px solid rgba(226, 232, 240, 0.9)' : 'none',
        boxShadow: isScrolled ? '0 4px 16px rgba(15, 41, 66, 0.06)' : 'none',
        transition: 'background-color 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
        color: 'text.primary',
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, md: 4 }, minHeight: 68 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton
            color="inherit"
            edge="start"
            onClick={onMenuClick}
            sx={{ display: 'inline-flex', [PERMANENT_NAV_QUERY]: { display: 'none' } }}
          >
            <MenuIcon />
          </IconButton>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                letterSpacing: '0.16em',
                color: '#475569',
                fontSize: '0.72rem',
              }}
            >
              CONDOMINIO RESIDENCIAL
            </Typography>
            <Box
              sx={{
                display: { xs: 'none', sm: 'block' },
                width: 64,
                height: 2,
                bgcolor: 'primary.main',
                borderRadius: 1,
              }}
            />
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <IconButton
            component={Link}
            href="/dashboard/notificaciones"
            size="small"
            aria-label={
              noLeidas === 0
                ? 'Notificaciones'
                : noLeidas === 1
                  ? '1 notificación sin leer'
                  : `${noLeidas} notificaciones sin leer`
            }
            sx={{ color: '#475569' }}
          >
            <Badge badgeContent={noLeidas} color="primary" invisible={noLeidas === 0}>
              <NotificationsNoneOutlinedIcon />
            </Badge>
          </IconButton>

          <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 1.5 }} />

          <Box
            onClick={(e) => setAnchorEl(e.currentTarget)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.2,
              cursor: 'pointer',
              py: 0.5,
              px: 1,
              borderRadius: 999,
              '&:hover': { bgcolor: '#F1F5F9' },
            }}
          >
            <Avatar
              sx={{
                width: 34,
                height: 34,
                bgcolor: '#E0F2FE',
                color: '#0369A1',
                fontSize: '0.82rem',
                fontWeight: 700,
              }}
            >
              {initials}
            </Avatar>
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, display: { xs: 'none', sm: 'block' } }}
            >
              {fullName}
            </Typography>
            <KeyboardArrowDownIcon fontSize="small" sx={{ color: 'text.secondary' }} />
          </Box>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}
            PaperProps={{ sx: { mt: 1, minWidth: 210, borderRadius: 2 } }}
          >
            <Box sx={{ px: 2, py: 1.2 }}>
              <Typography variant="subtitle2" fontWeight={700}>
                {fullName}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                {user?.email}
              </Typography>
              {user?.rol && (
                <Chip
                  label={user.rol}
                  size="small"
                  color="primary"
                  variant="outlined"
                  sx={{ mt: 0.8, height: 20, fontSize: '0.68rem' }}
                />
              )}
            </Box>
            <Divider />
            <MenuItem
              onClick={() => {
                setAnchorEl(null);
                logout();
              }}
              sx={{ color: 'error.main', gap: 1.2, py: 1.2 }}
            >
              <LogoutOutlinedIcon fontSize="small" />
              Cerrar sesión
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
