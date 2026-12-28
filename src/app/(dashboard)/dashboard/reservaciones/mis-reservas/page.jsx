'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
  Tabs,
  Tab,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import PageHeroBanner from '@/components/layout/PageHeroBanner';

export default function MisReservasPage() {
  const [reservas, setReservas] = useState([]);
  const [filtro, setFiltro] = useState('CONFIRMADA');
  const [loading, setLoading] = useState(true);
  const [confirmCancel, setConfirmCancel] = useState(null);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const hoy = new Date();
  const sysdate = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;

  const fetchMisReservas = useCallback(async (estatusFiltro) => {
    setLoading(true);
    try {
      const esHistorial = estatusFiltro === 'HISTORIAL';
      const esCanceladas = estatusFiltro === 'CANCELADA';
      const url = esHistorial
        ? '/api/reservaciones?mis=true&estatus=CONFIRMADA&soloPasadas=true'
        : esCanceladas
          ? '/api/reservaciones?mis=true&estatus=CANCELADA&incluirPasadas=true'
          : `/api/reservaciones?mis=true&estatus=${estatusFiltro}`;
      const res = await fetch(url, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (data.ok) {
        const lista = data.reservaciones || [];
        const h = new Date();
        const fechaActual = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`;
        if (esHistorial) {
          setReservas(
            lista.filter((r) => r.estatus === 'CONFIRMADA' && (r.fecha_reserva || '') < fechaActual)
          );
        } else if (esCanceladas) {
          setReservas(lista.filter((r) => r.estatus === 'CANCELADA'));
        } else {
          setReservas(lista.filter((r) => (r.fecha_reserva || '') >= fechaActual));
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMisReservas(filtro);
  }, [filtro, fetchMisReservas]);

  const handleCancelar = async () => {
    if (!confirmCancel) return;
    try {
      const res = await fetch(`/api/reservaciones/${confirmCancel._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estatus: 'CANCELADA' }),
      });
      const data = await res.json();
      if (data.ok) {
        setToast({ open: true, message: 'Reservación cancelada correctamente.', severity: 'info' });
        fetchMisReservas(filtro);
      } else {
        setToast({ open: true, message: data.message || 'No se pudo cancelar.', severity: 'error' });
      }
    } catch {
      setToast({ open: true, message: 'Error de conexión.', severity: 'error' });
    } finally {
      setConfirmCancel(null);
    }
  };

  const getChipStyle = (estatus) => {
    if (estatus === 'CANCELADA') return { bgcolor: '#FDECEA', color: '#C62828' };
    if (estatus === 'PENDIENTE') return { bgcolor: '#F5EBE0', color: '#9A6700' };
    return { bgcolor: '#E6F4EA', color: '#1E7E34' };
  };

  return (
    <Box>
      <PageHeroBanner
        title="Mis reservas"
        subtitle="Consulta el historial y estado de tus reservaciones de áreas comunes"
        imageUrl="/images/bannerReservas.jpeg"
      />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 3 }}>
        <Tabs value={filtro} onChange={(_, val) => setFiltro(val)} sx={{ bgcolor: '#FFFFFF', borderRadius: 3, px: 1, border: '1px solid #E2E8F0' }}>
          <Tab label="Confirmadas" value="CONFIRMADA" />
          <Tab label="Canceladas" value="CANCELADA" />
          <Tab label="Historial de reservas" value="HISTORIAL" />
        </Tabs>
        {/* <Button component={Link} href="/dashboard/reservaciones/reservar" variant="contained" startIcon={<AddIcon />}>
          Nueva reserva
        </Button> */}
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {[1, 2].map((n) => <Skeleton key={n} variant="rounded" height={115} sx={{ borderRadius: 4 }} />)}
        </Box>
      ) : reservas.length === 0 ? (
        <Card>
          <CardContent sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ mb: 1 }}>No hay reservaciones en esta categoría</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Puedes crear una nueva reservación desde el calendario de áreas comunes.
            </Typography>
            <Button component={Link} href="/dashboard/reservaciones/reservar" variant="contained">Ir a Reservar</Button>
          </CardContent>
        </Card>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {reservas.map((r) => (
            <Card key={r._id}>
              <CardContent sx={{ p: 2.5, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.2 }}>
                  <Box component="img" src={r.id_espacio?.imagen_url || '/images/toldosPiscina.jpeg'} alt={r.id_espacio?.nombre || 'Espacio'} sx={{ width: 92, height: 72, borderRadius: 2.5, objectFit: 'cover', flexShrink: 0 }} />
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Typography variant="h4" sx={{ fontSize: '1.05rem', fontWeight: 700 }}>{r.id_espacio?.nombre || 'Área común'}</Typography>
                      {r.id_elemento?.nombre && (
                        <Chip label={r.id_elemento.nombre} size="small" variant="outlined" color="primary" sx={{ fontWeight: 600 }} />
                      )}
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>#{r.codigo_reserva}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 0.8, color: 'text.secondary' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <CalendarTodayOutlinedIcon sx={{ fontSize: 15 }} />
                        <Typography variant="caption">{r.fecha_reserva}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <AccessTimeOutlinedIcon sx={{ fontSize: 15 }} />
                        <Typography variant="caption">{r.modalidad === 'DIA_COMPLETO' ? 'Día completo' : `${r.hora_inicio} - ${r.hora_fin}`}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <PeopleOutlineIcon sx={{ fontSize: 15 }} />
                        <Typography variant="caption">{r.cantidad_invitados} invitados</Typography>
                      </Box>
                    </Box>
                    {r.observaciones && <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>Nota: {r.observaciones}</Typography>}
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, alignSelf: { xs: 'flex-end', sm: 'center' } }}>
                  <Chip label={r.estatus} size="small" sx={{ ...getChipStyle(r.estatus), fontWeight: 700 }} />
                  {r.estatus !== 'CANCELADA' && (r.fecha_reserva || '') >= sysdate && (
                    <Button size="small" color="error" variant="outlined" startIcon={<CancelOutlinedIcon />} onClick={() => setConfirmCancel(r)}>
                      Cancelar
                    </Button>
                  )}
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      <Dialog open={Boolean(confirmCancel)} onClose={() => setConfirmCancel(null)} PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle fontWeight={700}>¿Cancelar reservación?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            ¿Estás seguro de que deseas cancelar tu reserva <strong>{confirmCancel?.codigo_reserva}</strong> para <strong>{confirmCancel?.id_espacio?.nombre}</strong> el día {confirmCancel?.fecha_reserva}?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setConfirmCancel(null)} color="inherit">Volver</Button>
          <Button onClick={handleCancelar} color="error" variant="contained">Sí, cancelar reserva</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast((p) => ({ ...p, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={toast.severity} variant="filled" sx={{ borderRadius: 3 }}>{toast.message}</Alert>
      </Snackbar>
    </Box>
  );
}

