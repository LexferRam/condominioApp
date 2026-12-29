'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Box, Typography, Button, Paper, Snackbar, Alert, Skeleton } from '@mui/material';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import HandymanOutlinedIcon from '@mui/icons-material/HandymanOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useAuth } from '@/context/AuthContext';
import { useRecibos } from '@/context/RecibosContext';
import { PERMANENT_NAV_QUERY } from '@/components/layout/Sidebar';
import { formatDolar } from '@/lib/recibosDemo';

const HERO_BACKGROUND = `/images/${encodeURIComponent('Fondo moderno de resort con piscina encurvada.png')}`;

export default function DashboardHomePage() {
  const { user, loading: authLoading } = useAuth();
  const { pendientes, ultimoRecibo } = useRecibos();
  const [infoToast, setInfoToast] = useState({ open: false, message: '' });

  const firstName = user?.nombres || '';

  const quickButtonSx = {
    bgcolor: '#FFFFFF',
    color: 'text.primary',
    border: '1px solid #DCE6F0',
    borderRadius: '14px',
    px: 2.5,
    py: 1.5,
    minWidth: { xs: '100%', sm: 215 },
    justifyContent: 'space-between',
    boxShadow: '0 2px 10px rgba(15, 41, 66, 0.04)',
    '&:hover': {
      bgcolor: '#F8FAFC',
      borderColor: 'primary.main',
      boxShadow: '0 6px 18px rgba(10, 117, 173, 0.1)',
    },
  };

  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        bgcolor: '#FFFFFF',
        flex: 1,
        width: '100%',
        mt: 0,
        minHeight: 'calc(100vh - 68px)',
        display: 'flex',
        alignItems: 'center',
        [PERMANENT_NAV_QUERY]: {
          mt: '-68px',
          minHeight: '100vh',
        },
        '@media (max-height: 499px)': {
          mt: 0,
          minHeight: 'auto',
          alignItems: 'flex-start',
          overflow: 'visible',
          flex: '1 0 auto',
        },
      }}
    >
      <Box
        component="img"
        src={HERO_BACKGROUND}
        alt=""
        sx={{
          display: 'block',
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: { xs: '78% top', md: 'center top' },
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      />

      <Box
        sx={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          maxWidth: { xs: '100%', md: 580 },
          px: { xs: 3, sm: 5, md: 6 },
          pt: 4,
          pb: 4,
          [PERMANENT_NAV_QUERY]: { pt: '96px' },
          '@media (max-height: 499px)': { pt: 2, pb: 3 },
        }}
      >
        <Box
          sx={{
            mb: 4,
            '@media (max-width:899.95px), (max-height:499px)': {
              bgcolor: 'rgba(255,255,255,0.92)',
              backdropFilter: 'blur(8px)',
              borderRadius: '16px',
              px: 2,
              py: 1.5,
              boxShadow: '0 8px 24px rgba(15, 41, 66, 0.08)',
            },
          }}
        >
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: '2rem', sm: '2.65rem', md: '3rem' },
              fontWeight: 400,
              color: '#0F2942',
              lineHeight: 1.15,
              mb: 1,
            }}
          >
            Bienvenido,{' '}
            {authLoading ? (
              <Skeleton
                component="span"
                variant="text"
                animation="wave"
                sx={{
                  display: 'inline-block',
                  width: { xs: 130, sm: 175 },
                  verticalAlign: 'middle',
                  borderRadius: 1,
                }}
              />
            ) : (
              <Box component="span" sx={{ fontWeight: 700, color: 'primary.main' }}>
                {firstName}
              </Box>
            )}
          </Typography>

          <Typography variant="body1" sx={{ color: '#334155', fontSize: { xs: '0.98rem', sm: '1.1rem' }, mb: 0 }}>
            Gestiona tu condominio de forma simple y segura
          </Typography>
        </Box>

        <Paper
          component={Link}
          href="/dashboard/recibos"
          elevation={0}
          sx={{
            bgcolor: '#E7F3FA',
            borderRadius: '20px',
            p: { xs: 2.5, sm: 3 },
            maxWidth: 440,
            mb: 3,
            cursor: 'pointer',
            textDecoration: 'none',
            display: 'block',
            border: '1px solid rgba(10, 117, 173, 0.08)',
            transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 8px 24px rgba(10, 117, 173, 0.1)',
            },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
              <ReceiptLongOutlinedIcon sx={{ color: 'primary.main', fontSize: 22 }} />
              <Typography variant="body1" sx={{ fontWeight: 600, color: '#334155' }}>
                Recibos
              </Typography>
            </Box>
            <ArrowForwardIcon sx={{ color: 'primary.main', fontSize: 20 }} />
          </Box>

          <Box sx={{ display: 'flex', gap: 2 }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: { xs: '2.15rem', sm: '2.5rem' },
                  fontWeight: 600,
                  color: '#064E78',
                  letterSpacing: '-0.03em',
                  lineHeight: 1,
                }}
              >
                {pendientes.length}
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748B', mt: 0.8, lineHeight: 1.3 }}>
                Recibos pendientes
              </Typography>
            </Box>

            <Box sx={{ width: '1px', bgcolor: '#CBD5E1', alignSelf: 'stretch' }} />

            <Box sx={{ flex: 1.15, minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: { xs: '1.35rem', sm: '1.55rem' },
                  fontWeight: 600,
                  color: '#064E78',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.15,
                  textTransform: 'capitalize',
                }}
              >
                {ultimoRecibo?.mes || '—'}
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748B', mt: 0.8, lineHeight: 1.3 }}>
                Último recibo
              </Typography>
              <Typography variant="body2" sx={{ color: '#0F2942', fontWeight: 600, mt: 0.4 }}>
                {ultimoRecibo ? formatDolar(ultimoRecibo.monto) : '—'}
              </Typography>
            </Box>
          </Box>
        </Paper>

        {user?.rol === 'PROPIETARIO' && (
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
            <Button
              component={Link}
              href="/dashboard/reservaciones/reservar"
              sx={quickButtonSx}
              endIcon={<ArrowForwardIcon sx={{ color: 'primary.main' }} />}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.3 }}>
                <CalendarMonthOutlinedIcon sx={{ color: 'primary.main', fontSize: 22 }} />
                <Typography variant="body2" fontWeight={600} color="text.primary">
                  Reservar área
                </Typography>
              </Box>
            </Button>

            <Button
              onClick={() =>
                setInfoToast({ open: true, message: 'El módulo de reporte de incidencias estará disponible próximamente.' })
              }
              sx={quickButtonSx}
              endIcon={<ArrowForwardIcon sx={{ color: 'primary.main' }} />}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.3 }}>
                <HandymanOutlinedIcon sx={{ color: 'primary.main', fontSize: 22 }} />
                <Typography variant="body2" fontWeight={600} color="text.primary">
                  Reportar incidencia
                </Typography>
              </Box>
            </Button>
          </Box>
        )}
      </Box>

      <Snackbar
        open={infoToast.open}
        autoHideDuration={3500}
        onClose={() => setInfoToast({ open: false, message: '' })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity="info" variant="filled" sx={{ borderRadius: 3 }}>
          {infoToast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

