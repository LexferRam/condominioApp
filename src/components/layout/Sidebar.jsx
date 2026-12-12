'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Box,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Divider,
  Typography,
  Drawer,
} from '@mui/material';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import ListAltOutlinedIcon from '@mui/icons-material/ListAltOutlined';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import WavesIcon from '@mui/icons-material/Waves';
import { useAuth } from '@/context/AuthContext';

export const DRAWER_WIDTH = 250;

function SidebarContent({ onNavigate }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const isReservacionesActive = pathname.startsWith('/dashboard/reservaciones');
  const isAdminSectionActive =
    pathname.startsWith('/dashboard/usuarios') || pathname.startsWith('/dashboard/roles');
  const [openReservas, setOpenReservas] = useState(true);
  const [openAdmin, setOpenAdmin] = useState(true);

  useEffect(() => {
    if (isReservacionesActive) setOpenReservas(true);
    if (isAdminSectionActive) setOpenAdmin(true);
  }, [isReservacionesActive, isAdminSectionActive]);

  const activePillStyle = {
    bgcolor: '#FFFFFF',
    color: '#064E78',
    borderRadius: '14px',
    boxShadow: '0 6px 16px rgba(0,0,0,0.14)',
    transition: 'all 0.2s ease',
    '& .MuiListItemIcon-root': { color: '#0A75AD' },
    '&:hover': { bgcolor: '#F8FAFC' },
  };

  const defaultItemStyle = {
    color: 'rgba(255,255,255,0.86)',
    borderRadius: '14px',
    mb: 0.5,
    transition: 'all 0.2s ease',
    '& .MuiListItemIcon-root': { color: 'rgba(255,255,255,0.82)' },
    '&:hover': { bgcolor: 'rgba(255,255,255,0.12)', color: '#FFFFFF', transform: 'translateX(2px)' },
  };

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(180deg, #075785 0%, #053E61 100%)',
        color: '#FFFFFF',
        px: 2,
        py: 3,
      }}
    >
      <Box sx={{ textAlign: 'center', mb: 2.5 }}>
        <WavesIcon sx={{ fontSize: 30, color: '#7DD3FC', mb: 0.5 }} />
        <Typography variant="h6" sx={{ fontWeight: 600, color: '#FFFFFF', lineHeight: 1.1 }}>
          mediterranée
        </Typography>
        <Typography variant="caption" sx={{ color: '#BAE6FD', fontStyle: 'italic', letterSpacing: '0.08em' }}>
          aquasal
        </Typography>
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.16)', mb: 2.5 }} />


      <List component="nav" sx={{ flexGrow: 1, px: 0.5 }}>
        <ListItemButton
          component={Link}
          href="/dashboard"
          onClick={onNavigate}
          sx={pathname === '/dashboard' ? activePillStyle : defaultItemStyle}
        >
          <ListItemIcon sx={{ minWidth: 38 }}>
            <HomeOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary="Inicio"
            primaryTypographyProps={{ fontSize: '0.94rem', fontWeight: pathname === '/dashboard' ? 700 : 500 }}
          />
        </ListItemButton>

        <ListItemButton
          onClick={() => setOpenReservas((prev) => !prev)}
          sx={{
            ...defaultItemStyle,
            mt: 0.5,
            bgcolor: isReservacionesActive && !openReservas ? 'rgba(255,255,255,0.14)' : 'transparent',
          }}
        >
          <ListItemIcon sx={{ minWidth: 38 }}>
            <EventAvailableOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary="Reservación de espacios"
            primaryTypographyProps={{ fontSize: '0.92rem', fontWeight: 600 }}
          />
          {openReservas ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
        </ListItemButton>

        <Collapse in={openReservas} timeout="auto" unmountOnExit>
          <List component="div" disablePadding sx={{ pl: 1.5, mt: 0.5 }}>
            <ListItemButton
              component={Link}
              href="/dashboard/reservaciones/reservar"
              onClick={onNavigate}
              sx={
                pathname === '/dashboard/reservaciones/reservar'
                  ? { ...activePillStyle, mb: 0.5 }
                  : defaultItemStyle
              }
            >
              <ListItemIcon sx={{ minWidth: 34 }}>
                <CalendarMonthOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary="Reservar"
                primaryTypographyProps={{
                  fontSize: '0.9rem',
                  fontWeight: pathname === '/dashboard/reservaciones/reservar' ? 700 : 500,
                }}
              />
            </ListItemButton>

            <ListItemButton
              component={Link}
              href="/dashboard/reservaciones/mis-reservas"
              onClick={onNavigate}
              sx={
                pathname === '/dashboard/reservaciones/mis-reservas'
                  ? { ...activePillStyle, mb: 0.5 }
                  : defaultItemStyle
              }
            >
              <ListItemIcon sx={{ minWidth: 34 }}>
                <ListAltOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary="Mis reservas"
                primaryTypographyProps={{
                  fontSize: '0.9rem',
                  fontWeight: pathname === '/dashboard/reservaciones/mis-reservas' ? 700 : 500,
                }}
              />
            </ListItemButton>

            {(!user || user.rol === 'ADMINISTRADOR') && (
              <ListItemButton
                component={Link}
                href="/dashboard/reservaciones/areas-comunes"
                onClick={onNavigate}
                sx={
                  pathname === '/dashboard/reservaciones/areas-comunes'
                    ? { ...activePillStyle, mb: 0.5 }
                    : defaultItemStyle
                }
              >
                <ListItemIcon sx={{ minWidth: 34 }}>
                  <SettingsOutlinedIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText
                  primary="Administración de áreas comunes"
                  primaryTypographyProps={{
                    fontSize: '0.88rem',
                    lineHeight: 1.25,
                    fontWeight: pathname === '/dashboard/reservaciones/areas-comunes' ? 700 : 500,
                  }}
                />
              </ListItemButton>
            )}
          </List>
        </Collapse>

        {user?.rol === 'ADMINISTRADOR' && (
          <>
            <ListItemButton
              onClick={() => setOpenAdmin((prev) => !prev)}
              sx={{
                ...defaultItemStyle,
                mt: 0.5,
                bgcolor: isAdminSectionActive && !openAdmin ? 'rgba(255,255,255,0.14)' : 'transparent',
              }}
            >
              <ListItemIcon sx={{ minWidth: 38 }}>
                <AdminPanelSettingsOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary="Administración"
                primaryTypographyProps={{ fontSize: '0.92rem', fontWeight: 600 }}
              />
              {openAdmin ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
            </ListItemButton>

            <Collapse in={openAdmin} timeout="auto" unmountOnExit>
              <List component="div" disablePadding sx={{ pl: 1.5, mt: 0.5 }}>
                <ListItemButton
                  component={Link}
                  href="/dashboard/usuarios"
                  onClick={onNavigate}
                  sx={pathname === '/dashboard/usuarios' ? { ...activePillStyle, mb: 0.5 } : defaultItemStyle}
                >
                  <ListItemIcon sx={{ minWidth: 34 }}>
                    <PeopleOutlineIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Usuarios"
                    primaryTypographyProps={{
                      fontSize: '0.9rem',
                      fontWeight: pathname === '/dashboard/usuarios' ? 700 : 500,
                    }}
                  />
                </ListItemButton>

                <ListItemButton
                  component={Link}
                  href="/dashboard/roles"
                  onClick={onNavigate}
                  sx={pathname === '/dashboard/roles' ? { ...activePillStyle, mb: 0.5 } : defaultItemStyle}
                >
                  <ListItemIcon sx={{ minWidth: 34 }}>
                    <SecurityOutlinedIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Roles"
                    primaryTypographyProps={{
                      fontSize: '0.9rem',
                      fontWeight: pathname === '/dashboard/roles' ? 700 : 500,
                    }}
                  />
                </ListItemButton>
              </List>
            </Collapse>
          </>
        )}
      </List>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.16)', my: 2 }} />

      <List sx={{ px: 0.5 }}>
        <ListItemButton component={Link} href="/dashboard/reservaciones/reservar" onClick={onNavigate} sx={defaultItemStyle}>
          <ListItemIcon sx={{ minWidth: 38 }}>
            <HelpOutlineOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Ayuda" primaryTypographyProps={{ fontSize: '0.9rem' }} />
        </ListItemButton>

        <ListItemButton onClick={logout} sx={defaultItemStyle}>
          <ListItemIcon sx={{ minWidth: 38 }}>
            <LogoutOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Cerrar sesión" primaryTypographyProps={{ fontSize: '0.9rem' }} />
        </ListItemButton>
      </List>
    </Box>
  );
}

export default function Sidebar({ mobileOpen, onMobileClose }) {
  return (
    <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH, border: 'none' },
        }}
      >
        <SidebarContent onNavigate={onMobileClose} />
      </Drawer>

      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH, border: 'none' },
        }}
      >
        <SidebarContent />
      </Drawer>
    </Box>
  );
}
