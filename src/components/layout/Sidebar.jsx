'use client';

import { useState, useEffect, useCallback } from 'react';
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
  Drawer,
  Skeleton,
  useMediaQuery,
} from '@mui/material';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import ListAltOutlinedIcon from '@mui/icons-material/ListAltOutlined';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import PollOutlinedIcon from '@mui/icons-material/PollOutlined';
import MeetingRoomOutlinedIcon from '@mui/icons-material/MeetingRoomOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import { useAuth } from '@/context/AuthContext';

export const DRAWER_WIDTH = 250;

// A phone on its side is wide enough for the docked menu, but too short.
// Keep the drawer as an overlay until there is height for the home underneath.
export const PERMANENT_NAV_QUERY = '@media (min-width:900px) and (min-height:500px)';

const LOGO_SRC = encodeURI('/images/Logo Mediterráneo Aquasal en Azul y Gris.png');
const WAVE_SRC = '/images/olas-turquesa.png';

const ICON_MAP = {
  home: HomeOutlinedIcon,
  receipt: ReceiptLongOutlinedIcon,
  meeting_room: MeetingRoomOutlinedIcon,
  event_available: EventAvailableOutlinedIcon,
  calendar: CalendarMonthOutlinedIcon,
  list_alt: ListAltOutlinedIcon,
  settings: SettingsOutlinedIcon,
  admin_panel: AdminPanelSettingsOutlinedIcon,
  people: PeopleOutlineIcon,
  security: SecurityOutlinedIcon,
  assessment: AssessmentOutlinedIcon,
  campaign: CampaignOutlinedIcon,
  description: DescriptionOutlinedIcon,
  poll: PollOutlinedIcon,
  support_agent: SupportAgentOutlinedIcon,
};

function renderMenuIcon(icono) {
  const IconComponent = ICON_MAP[icono] || ListAltOutlinedIcon;
  return <IconComponent fontSize="small" />;
}

function isRouteActive(item, pathname) {
  if (!item?.ruta) return false;
  return item.coincidencia_ruta === 'PREFIX'
    ? pathname.startsWith(item.ruta)
    : pathname === item.ruta;
}

function SidebarContent({ onNavigate, opciones, loadingMenu }) {
  const pathname = usePathname();
  const { logout } = useAuth();
  const shortNav = useMediaQuery('(max-height: 760px)');
  const [openGroups, setOpenGroups] = useState({});

  useEffect(() => {
    if (!opciones.length) return;
    setOpenGroups((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const item of opciones) {
        if (item.hijos?.length) {
          const childActive = item.hijos.some((child) => isRouteActive(child, pathname));
          if (childActive && !next[item._id]) {
            next[item._id] = true;
            changed = true;
          } else if (next[item._id] === undefined) {
            next[item._id] = childActive || !shortNav;
            changed = true;
          }
        }
      }
      return changed ? next : prev;
    });
  }, [opciones, pathname, shortNav]);

  const toggleGroup = (id) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !(prev[id] ?? true) }));
  };

  const compactItem = {
    '@media (max-height: 760px)': {
      minHeight: 34,
      py: 0.35,
      mb: 0.25,
    },
  };

  const activePillStyle = {
    ...compactItem,
    bgcolor: '#FFFFFF',
    color: '#064E78',
    borderRadius: '14px',
    boxShadow: '0 6px 16px rgba(0,0,0,0.14)',
    transition: 'all 0.2s ease',
    '& .MuiListItemIcon-root': { color: '#0A75AD' },
    '&:hover': { bgcolor: '#F8FAFC' },
  };

  const defaultItemStyle = {
    ...compactItem,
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
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(180deg, #08628F 0%, #064E78 48%, #043554 100%)',
        color: '#FFFFFF',
      }}
    >
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          px: 2,
          pt: 2.75,
          pb: 1,
          '@media (max-height: 760px)': { pt: 1.25, pb: 0.5 },
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(255,255,255,0.6) transparent',
          '&::-webkit-scrollbar': { width: 8 },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: 'rgba(255,255,255,0.6)',
            borderRadius: 99,
          },
        }}
      >
        <Box sx={{ textAlign: 'center', mb: 2.25, px: 0.5, '@media (max-height: 760px)': { mb: 1 } }}>
          <Box
            component="img"
            src={LOGO_SRC}
            alt="Méditerranée Aquasal"
            sx={{
              width: '100%',
              maxWidth: 198,
              height: 'auto',
              display: 'block',
              mx: 'auto',
              filter: 'brightness(0) invert(1)',
              userSelect: 'none',
              '@media (max-height: 760px)': { maxWidth: 132, maxHeight: 52 },
            }}
          />
        </Box>

        <Box
          sx={{
            height: '1px',
            mx: 1,
            mb: 2.25,
            bgcolor: 'rgba(255,255,255,0.55)',
          }}
        />

        <List
          component="nav"
          sx={{
            px: 0.5,
            '@media (max-height: 760px)': {
              '& .MuiListItemText-primary': {
                whiteSpace: 'nowrap',
                fontSize: '0.84rem !important',
              },
            },
          }}
        >
          {loadingMenu ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {[1, 2, 3, 4].map((n) => (
                <Skeleton
                  key={n}
                  variant="rounded"
                  height={40}
                  sx={{ borderRadius: '14px', bgcolor: 'rgba(255,255,255,0.12)' }}
                />
              ))}
            </Box>
          ) : (
            opciones.map((item) => {
              const hasChildren = Boolean(item.hijos && item.hijos.length > 0);

              if (!hasChildren) {
                const active = isRouteActive(item, pathname);
                return (
                  <ListItemButton
                    key={item._id}
                    component={Link}
                    href={item.ruta || '/dashboard'}
                    onClick={onNavigate}
                    sx={active ? activePillStyle : defaultItemStyle}
                  >
                    <ListItemIcon sx={{ minWidth: 38 }}>{renderMenuIcon(item.icono)}</ListItemIcon>
                    <ListItemText
                      primary={item.nombre}
                      primaryTypographyProps={{
                        fontSize: '0.94rem',
                        fontWeight: active ? 700 : 500,
                      }}
                    />
                  </ListItemButton>
                );
              }

              const isGroupActive = item.hijos.some((child) => isRouteActive(child, pathname));
              const isOpen = openGroups[item._id] ?? !shortNav;

              return (
                <Box key={item._id}>
                  <ListItemButton
                    onClick={() => toggleGroup(item._id)}
                    sx={{
                      ...defaultItemStyle,
                      mt: 0.5,
                      bgcolor: isGroupActive && !isOpen ? 'rgba(255,255,255,0.14)' : 'transparent',
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 38 }}>{renderMenuIcon(item.icono)}</ListItemIcon>
                    <ListItemText
                      primary={item.nombre}
                      primaryTypographyProps={{ fontSize: '0.92rem', fontWeight: 600 }}
                    />
                    {isOpen ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
                  </ListItemButton>

                  <Collapse in={isOpen} timeout="auto" unmountOnExit>
                    <List component="div" disablePadding sx={{ pl: 1.5, mt: 0.5 }}>
                      {item.hijos.map((child) => {
                        const childActive = isRouteActive(child, pathname);
                        return (
                          <ListItemButton
                            key={child._id}
                            component={Link}
                            href={child.ruta || '/dashboard'}
                            onClick={onNavigate}
                            sx={childActive ? { ...activePillStyle, mb: 0.5 } : defaultItemStyle}
                          >
                            <ListItemIcon sx={{ minWidth: 34 }}>
                              {renderMenuIcon(child.icono)}
                            </ListItemIcon>
                            <ListItemText
                              primary={child.nombre}
                              primaryTypographyProps={{
                                fontSize: '0.9rem',
                                lineHeight: 1.25,
                                fontWeight: childActive ? 700 : 500,
                              }}
                            />
                          </ListItemButton>
                        );
                      })}
                    </List>
                  </Collapse>
                </Box>
              );
            })
          )}
        </List>
      </Box>

      <Box
        sx={{
          flexShrink: 0,
          px: 2,
          pt: 0.5,
          pb: 1.25,
          '@media (max-height: 760px)': {
            position: 'relative',
            zIndex: 1,
            pt: 0,
            pb: 0.5,
            background: 'linear-gradient(180deg, rgba(6, 78, 120, 0.2) 0%, #043554 28%)',
          },
        }}
      >
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.16)', mb: 1 }} />

        <List sx={{ px: 0.5, py: 0 }}>
          <ListItemButton
            component={Link}
            href="/dashboard/reservaciones/reservar"
            onClick={onNavigate}
            sx={defaultItemStyle}
          >
            <ListItemIcon sx={{ minWidth: 38 }}>
              <HelpOutlineOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Ayuda" primaryTypographyProps={{ fontSize: '0.9rem' }} />
          </ListItemButton>

          <ListItemButton onClick={logout} sx={{ ...defaultItemStyle, mb: 0 }}>
            <ListItemIcon sx={{ minWidth: 38 }}>
              <LogoutOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Cerrar sesión" primaryTypographyProps={{ fontSize: '0.9rem' }} />
          </ListItemButton>
        </List>
      </Box>

      <Box
        aria-hidden
        sx={{
          height: 168,
          '@media (max-height: 760px)': {
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 0,
            height: 72,
          },
          '@media (max-height: 520px)': { height: 48 },
          flexShrink: 0,
          backgroundImage: `url("${WAVE_SRC}")`,
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center bottom',
          backgroundSize: 'cover',
          pointerEvents: 'none',
          maskImage: 'linear-gradient(to bottom, transparent 0%, transparent 8%, #000 36%)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, transparent 8%, #000 36%)',
        }}
      />
    </Box>
  );
}

export default function Sidebar({ mobileOpen, onMobileClose }) {
  const { user } = useAuth();
  const [opciones, setOpciones] = useState([]);
  const [loadingMenu, setLoadingMenu] = useState(true);

  const fetchOpciones = useCallback(async () => {
    setLoadingMenu(true);
    try {
      const res = await fetch('/api/opciones-menu', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data.ok) {
          setOpciones(data.opciones || []);
        }
      }
    } catch (err) {
      console.error('Error cargando menú:', err);
    } finally {
      setLoadingMenu(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchOpciones();
    }
  }, [user, fetchOpciones]);

  return (
    <Box
      component="nav"
      sx={{
        width: 0,
        flexShrink: 0,
        [PERMANENT_NAV_QUERY]: { width: DRAWER_WIDTH },
      }}
    >
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: 'block',
          [PERMANENT_NAV_QUERY]: { display: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: DRAWER_WIDTH,
            border: 'none',
            overflow: 'hidden',
            bgcolor: '#043554',
          },
        }}
      >
        <SidebarContent
          onNavigate={onMobileClose}
          opciones={opciones}
          loadingMenu={loadingMenu}
        />
      </Drawer>

      <Drawer
        variant="permanent"
        open
        sx={{
          display: 'none',
          [PERMANENT_NAV_QUERY]: { display: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: DRAWER_WIDTH,
            border: 'none',
            overflow: 'hidden',
            bgcolor: '#043554',
          },
        }}
      >
        <SidebarContent opciones={opciones} loadingMenu={loadingMenu} />
      </Drawer>
    </Box>
  );
}
