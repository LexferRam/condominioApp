'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Box, Typography, Button, Paper, Divider, Snackbar, Alert } from '@mui/material';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import { useAuth } from '@/context/AuthContext';

dayjs.locale('es');

export default function DashboardHomePage() {
  const { user } = useAuth();
  const [infoToast, setInfoToast] = useState({ open: false, message: '' });

  const mesActual = dayjs().format('MMMM YYYY');
  const firstName = user?.nombres || 'Reinaldo';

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
        minHeight: { xs: 'calc(100vh - 110px)', md: 'calc(100vh - 125px)' },
        borderRadius: 4,
        overflow: 'hidden',
        bgcolor: '#FFFFFF',
        border: '1px solid #EEF2F6',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: -120,
          right: -80,
          width: { xs: 320, md: 680 },
          height: { xs: 320, md: 680 },
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(186,230,253,0.45) 0%, rgba(224,242,254,0.12) 70%, transparent 100%)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      <Box
        sx={{
          display: { xs: 'none', md: 'block' },
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          width: { md: '52%', lg: '56%' },
          backgroundImage: 'url(/images/hero-villa.svg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center right',
          borderTopLeftRadius: '420px',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          maxWidth: { xs: '100%', md: 580 },
          px: { xs: 3, sm: 5, md: 6 },
          py: { xs: 4, md: 6 },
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
          <Box component="span" sx={{ fontWeight: 700, color: 'primary.main' }}>
            {firstName}
          </Box>
        </Typography>

        <Typography variant="body1" sx={{ color: 'text.secondary', fontSize: { xs: '0.98rem', sm: '1.1rem' }, mb: 4 }}>
          Gestiona tu condominio de forma simple y segura
        </Typography>

        {/* Tarjeta Estado de cuenta */}
        <Paper
          elevation={0}
          onClick={() =>
            setInfoToast({ open: true, message: 'Módulo de estado de cuenta y pagos disponible próximamente.' })
          }
          sx={{
            bgcolor: '#EDF5FA',
            borderRadius: '20px',
            p: { xs: 2.5, sm: 3.2 },
            maxWidth: 380,
            mb: 3,
            cursor: 'pointer',
            border: '1px solid rgba(10, 117, 173, 0.08)',
            transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 8px 24px rgba(10, 117, 173, 0.1)',
            },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 1.5 }}>
            <AccountBalanceWalletOutlinedIcon sx={{ color: 'primary.main', fontSize: 22 }} />
            <Typography variant="body1" sx={{ fontWeight: 500, color: '#334155' }}>
              Estado de cuenta
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
            <Typography
              sx={{
                fontSize: { xs: '2.15rem', sm: '2.65rem' },
                fontWeight: 500,
                color: '#064E78',
                letterSpacing: '-0.02em',
                lineHeight: 1.1,
              }}
            >
              € 112,50
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.2, pl: 2, borderLeft: '1px solid #CBD5E1' }}>
              <ArrowForwardIcon sx={{ color: 'primary.main', fontSize: 22 }} />
            </Box>
          </Box>

          <Typography variant="body2" sx={{ color: '#64748B', fontSize: '0.92rem' }}>
            Cuota de {mesActual}
          </Typography>
        </Paper>

        {/* Botón principal Pagar cuota */}
        <Button
          variant="contained"
          size="large"
          endIcon={<ArrowForwardIcon />}
          onClick={() =>
            setInfoToast({ open: true, message: 'Pasarela de pago de cuotas en preparación.' })
          }
          sx={{
            minWidth: { xs: '100%', sm: 235 },
            py: 1.4,
            px: 3.5,
            justifyContent: 'space-between',
            fontSize: '1rem',
          }}
        >
          Pagar cuota
        </Button>

        <Divider sx={{ my: 4, maxWidth: 460, borderColor: '#E2E8F0' }} />

        {/* Acciones rápidas inferiores */}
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
              <BuildOutlinedIcon sx={{ color: 'primary.main', fontSize: 22 }} />
              <Typography variant="body2" fontWeight={600} color="text.primary">
                Reportar incidencia
              </Typography>
            </Box>
          </Button>
        </Box>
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

