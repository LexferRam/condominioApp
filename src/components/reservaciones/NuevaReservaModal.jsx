'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Box,
  Typography,
  Alert,
  Chip,
  Divider,
  CircularProgress,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CloseIcon from '@mui/icons-material/Close';
import dayjs from 'dayjs';

export default function NuevaReservaModal({
  open,
  onClose,
  espacios = [],
  initialEspacio = null,
  selectedDate,
  onSuccess,
}) {
  const [espacioId, setEspacioId] = useState('');
  const [elementoId, setElementoId] = useState('');
  const [fecha, setFecha] = useState(selectedDate || '');
  const [horaInicio, setHoraInicio] = useState('10:00');
  const [horaFin, setHoraFin] = useState('12:00');
  const [invitados, setInvitados] = useState(4);
  const [observaciones, setObservaciones] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [misReservas, setMisReservas] = useState([]);
  const [loadingMisReservas, setLoadingMisReservas] = useState(false);

  const resetState = () => {
    setEspacioId('');
    setElementoId('');
    setFecha(selectedDate || '');
    setHoraInicio('10:00');
    setHoraFin('12:00');
    setInvitados(4);
    setObservaciones('');
    setError('');
  };

  useEffect(() => {
    if (open) {
      setError('');
      setFecha(selectedDate || '');
      setEspacioId(initialEspacio?._id || espacios[0]?._id || '');
      setElementoId('');
      setHoraInicio('10:00');
      setHoraFin('12:00');
      setInvitados(4);
      setObservaciones('');

      let active = true;
      const fechaConsulta = selectedDate || '';
      if (fechaConsulta) {
        setLoadingMisReservas(true);
        fetch(`/api/reservaciones?fecha=${encodeURIComponent(fechaConsulta)}`, { cache: 'no-store' })
          .then((res) => res.json())
          .then((data) => {
            if (active && data.ok) {
              setMisReservas(data.reservaciones || []);
            }
          })
          .catch(() => {})
          .finally(() => {
            if (active) setLoadingMisReservas(false);
          });
      } else {
        setMisReservas([]);
      }
      return () => {
        active = false;
      };
    } else {
      resetState();
    }
  }, [open, initialEspacio, espacios, selectedDate]);

  const espacioActual = espacios.find((e) => e._id === espacioId) || null;
  const esDiaCompleto = espacioActual?.modalidad_reserva === 'DIA_COMPLETO';
  const elementosNoInactivos = (espacioActual?.elementos || []).filter(
    (el) => el.estatus !== 'INACTIVO'
  );
  const tieneElementos = elementosNoInactivos.length > 0;
  const elementosDisponibles = elementosNoInactivos.filter(
    (el) => !(esDiaCompleto && el.estado_disponibilidad === 'RESERVADO')
  );
  const elementoActual =
    elementosDisponibles.find((el) => el._id === elementoId) || null;

  useEffect(() => {
    if (!espacioActual) {
      setElementoId('');
      return;
    }
    const activos = (espacioActual.elementos || []).filter(
      (el) =>
        el.estatus === 'ACTIVO' &&
        !(espacioActual.modalidad_reserva === 'DIA_COMPLETO' && el.estado_disponibilidad === 'RESERVADO')
    );
    if (activos.length === 0) {
      setElementoId('');
      return;
    }
    setElementoId((prev) => {
      if (prev && activos.some((el) => el._id === prev)) return prev;
      const primeroLibre = activos.find((el) => el.estado_disponibilidad !== 'RESERVADO');
      return (primeroLibre || activos[0])._id;
    });
  }, [espacioId, espacioActual]);

  const capacidadMaxActual =
    elementoActual?.capacidad_maxima || espacioActual?.capacidad_maxima || 50;
  const reservasDiaMostrar = tieneElementos
    ? elementoActual?.reservas_dia || []
    : espacioActual?.reservas_dia || [];
  const reservasResumen = misReservas
    .filter((r) => {
      if (r.estatus !== 'CONFIRMADA') return false;
      if (fecha && r.fecha_reserva !== fecha) return false;
      if (espacioId && r.id_espacio?._id !== espacioId) return false;
      if (tieneElementos) {
        if (!r.id_elemento?._id) return false;
        if (!esDiaCompleto && elementoId && r.id_elemento._id !== elementoId) return false;
      }
      return true;
    })
    .sort((a, b) => {
      const dateA = a.id_elemento?.createdAt ? new Date(a.id_elemento.createdAt).getTime() : 0;
      const dateB = b.id_elemento?.createdAt ? new Date(b.id_elemento.createdAt).getTime() : 0;
      if (dateA !== dateB) return dateA - dateB;
      return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/reservaciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_espacio: espacioId,
          id_elemento: tieneElementos ? elementoId : null,
          fecha_reserva: fecha,
          hora_inicio: esDiaCompleto ? null : horaInicio,
          hora_fin: esDiaCompleto ? null : horaFin,
          cantidad_invitados: Number(invitados),
          observaciones,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'No se pudo completar la reservación.');
        setLoading(false);
        return;
      }
      setLoading(false);
      resetState();
      onSuccess?.(data.reservacion);
      onClose();
    } catch {
      setError('Error de conexión con el servidor.');
      setLoading(false);
    }
  };

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const disabledFieldSx = {
    '& .MuiInputLabel-root.Mui-disabled': {
      color: '#334155',
      fontWeight: 600,
    },
    '& .MuiOutlinedInput-root.Mui-disabled': {
      bgcolor: '#E2E8F0',
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: '#94A3B8',
      },
    },
    '& .MuiInputBase-input.Mui-disabled, & .MuiSelect-select.Mui-disabled': {
      WebkitTextFillColor: '#475569',
      color: '#475569',
      fontWeight: 500,
    },
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      fullScreen={isMobile}
      PaperProps={{ sx: { borderRadius: { xs: 0, sm: 4 } } }}
    >
      <DialogTitle sx={{ pb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
          <EventAvailableIcon color="primary" />
          <Typography variant="h6" fontWeight={700} component="span">
            Nueva reservación
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small" aria-label="Cerrar">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, overflowY: 'auto' }}>
          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            label="Fecha de reserva"
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            disabled
            required
            fullWidth
            InputLabelProps={{ shrink: true }}
            sx={disabledFieldSx}
          />

          <TextField
            select
            label="Área común"
            value={espacioId}
            onChange={(e) => setEspacioId(e.target.value)}
            disabled={Boolean(initialEspacio?._id)}
            required
            fullWidth
            sx={Boolean(initialEspacio?._id) ? disabledFieldSx : undefined}
          >
            {espacios.map((esp) => (
              <MenuItem key={esp._id} value={esp._id}>
                {esp.nombre} — {esp.modalidad_reserva === 'DIA_COMPLETO' ? 'Día completo' : 'Por horas'}
              </MenuItem>
            ))}
          </TextField>

          {tieneElementos && elementosDisponibles.length === 0 && (
            <Alert severity="warning">
              Todos los elementos de {espacioActual?.nombre} ya están reservados para el día{' '}
              {fecha ? dayjs(fecha).format('DD/MM/YYYY') : ''}.
            </Alert>
          )}

          {tieneElementos && elementosDisponibles.length > 0 && (
            <TextField
              select
              label="Elemento a reservar"
              value={elementoId}
              onChange={(e) => setElementoId(e.target.value)}
              required
              fullWidth
              sx={
                elementoActual?.estado_disponibilidad === 'RESERVADO'
                  ? { '& .MuiSelect-select': { color: '#C62828', fontWeight: 600 } }
                  : undefined
              }
            >
              {elementosDisponibles.map((el) => {
                const esReservado = el.estado_disponibilidad === 'RESERVADO';
                const disabled = el.estatus !== 'ACTIVO';
                const estadoTexto =
                  el.estatus === 'MANTENIMIENTO'
                    ? 'En mantenimiento'
                    : esReservado
                      ? 'Reservado'
                      : el.estado_disponibilidad === 'PARCIAL'
                        ? 'Con reservas parciales'
                        : 'Disponible';
                return (
                  <MenuItem
                    key={el._id}
                    value={el._id}
                    disabled={disabled}
                    sx={
                      esReservado
                        ? {
                            color: '#C62828',
                            bgcolor: '#FDECEA',
                            fontWeight: 600,
                            '&:hover': { bgcolor: '#FADBD8' },
                            '&.Mui-selected': { bgcolor: '#FADBD8' },
                            '&.Mui-selected:hover': { bgcolor: '#F5B7B1' },
                          }
                        : undefined
                    }
                  >
                    {el.nombre} — {estadoTexto}
                  </MenuItem>
                );
              })}
            </TextField>
          )}

          {espacioActual && (
            <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: '#F1F6FA', border: '1px solid #E2E8F0' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Typography variant="body2" fontWeight={600}>
                  Modalidad:
                </Typography>
                <Chip
                  size="small"
                  label={esDiaCompleto ? 'Día completo' : `Por horas (${espacioActual.hora_apertura} - ${espacioActual.hora_cierre})`}
                  color="primary"
                  variant="outlined"
                />
              </Box>
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                Capacidad máxima: {capacidadMaxActual} personas
              </Typography>

              {reservasDiaMostrar.length > 0 && (
                <Box sx={{ mt: 1 }}>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="caption" fontWeight={700} color="warning.main" display="block">
                    Reservas ya registradas para {fecha ? dayjs(fecha).format('DD/MM/YYYY') : ''}
                    {elementoActual ? ` (${elementoActual.nombre})` : ''}:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8, mt: 0.5 }}>
                    {reservasDiaMostrar.map((r) => (
                      <Chip
                        key={r._id}
                        size="small"
                        icon={<AccessTimeIcon sx={{ fontSize: 14 }} />}
                        label={r.modalidad === 'DIA_COMPLETO' ? 'Todo el día ocupado' : `${r.hora_inicio} - ${r.hora_fin}`}
                        sx={{ bgcolor: '#F5EBE0', color: '#9A6700', fontWeight: 600 }}
                      />
                    ))}
                  </Box>
                </Box>
              )}
            </Box>
          )}

          {!esDiaCompleto && (
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <TextField
                label="Hora inicio"
                type="time"
                value={horaInicio}
                onChange={(e) => setHoraInicio(e.target.value)}
                required
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="Hora fin"
                type="time"
                value={horaFin}
                onChange={(e) => setHoraFin(e.target.value)}
                required
                InputLabelProps={{ shrink: true }}
              />
            </Box>
          )}

          <TextField
            label="Cantidad de invitados"
            type="number"
            value={invitados}
            onChange={(e) => setInvitados(e.target.value)}
            inputProps={{ min: 1, max: capacidadMaxActual }}
            required
            fullWidth
          />

          <TextField
            label="Observaciones (opcional)"
            multiline
            rows={2}
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
            placeholder="Ej. Cumpleaños familiar, requiere mesas adicionales..."
            fullWidth
          />

          <Divider sx={{ my: 0.5 }} />

          <Box>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
              Resumen de reservaciones ({reservasResumen.length})
            </Typography>
            {loadingMisReservas ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                <CircularProgress size={22} />
              </Box>
            ) : reservasResumen.length === 0 ? (
              <Typography variant="caption" color="text.secondary">
                No hay reservaciones registradas para esta selección.
              </Typography>
            ) : (
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2.5, maxHeight: 200 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, bgcolor: '#F8FAFC' }}>Área / Elemento</TableCell>
                      <TableCell sx={{ fontWeight: 700, bgcolor: '#F8FAFC' }}>Usuario</TableCell>
                      <TableCell sx={{ fontWeight: 700, bgcolor: '#F8FAFC' }}>Fecha</TableCell>
                      <TableCell sx={{ fontWeight: 700, bgcolor: '#F8FAFC' }}>Horario</TableCell>
                      <TableCell sx={{ fontWeight: 700, bgcolor: '#F8FAFC' }}>Estatus</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {reservasResumen.map((r) => {
                      const chipStyle =
                        r.estatus === 'CANCELADA'
                          ? { bgcolor: '#FDECEA', color: '#C62828' }
                          : r.estatus === 'PENDIENTE'
                            ? { bgcolor: '#F5EBE0', color: '#9A6700' }
                            : { bgcolor: '#E6F4EA', color: '#1E7E34' };
                      const nombreUsuario =
                        [r.id_usuario?.nombres, r.id_usuario?.apellidos].filter(Boolean).join(' ') ||
                        r.id_usuario?.email ||
                        '—';
                      return (
                        <TableRow key={r._id} hover>
                          <TableCell>
                            <Typography variant="caption" fontWeight={600} display="block">
                              {r.id_espacio?.nombre || 'Área común'}
                            </Typography>
                            {r.id_elemento?.nombre && (
                              <Typography variant="caption" color="primary.main" display="block">
                                {r.id_elemento.nombre}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption">{nombreUsuario}</Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption">
                              {r.fecha_reserva ? dayjs(r.fecha_reserva).format('DD/MM/YYYY') : '—'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption">
                              {r.modalidad === 'DIA_COMPLETO'
                                ? 'Día completo'
                                : `${r.hora_inicio} - ${r.hora_fin}`}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={r.estatus}
                              size="small"
                              sx={{ ...chipStyle, fontWeight: 700, height: 20, fontSize: '0.68rem' }}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} color="inherit" variant="outlined">
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={
              loading ||
              (tieneElementos && (!elementoActual || elementoActual.estatus !== 'ACTIVO')) ||
              (esDiaCompleto &&
                (tieneElementos
                  ? elementoActual?.estado_disponibilidad === 'RESERVADO'
                  : espacioActual?.estado_disponibilidad === 'RESERVADO'))
            }
          >
            {loading ? <CircularProgress size={20} color="inherit" /> : 'Confirmar reserva'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
