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
  useTheme,
  useMediaQuery,
} from '@mui/material';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CloseIcon from '@mui/icons-material/Close';

export default function NuevaReservaModal({
  open,
  onClose,
  espacios = [],
  initialEspacio = null,
  selectedDate,
  onSuccess,
}) {
  const [espacioId, setEspacioId] = useState('');
  const [fecha, setFecha] = useState(selectedDate || '');
  const [horaInicio, setHoraInicio] = useState('10:00');
  const [horaFin, setHoraFin] = useState('12:00');
  const [invitados, setInvitados] = useState(4);
  const [observaciones, setObservaciones] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setError('');
      setFecha(selectedDate || '');
      setEspacioId(initialEspacio?._id || espacios[0]?._id || '');
      setInvitados(4);
      setObservaciones('');
    }
  }, [open, initialEspacio, espacios, selectedDate]);

  const espacioActual = espacios.find((e) => e._id === espacioId) || null;
  const esDiaCompleto = espacioActual?.modalidad_reserva === 'DIA_COMPLETO';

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
      onSuccess?.(data.reservacion);
      onClose();
    } catch {
      setError('Error de conexión con el servidor.');
      setLoading(false);
    }
  };

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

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
            select
            label="Área común"
            value={espacioId}
            onChange={(e) => setEspacioId(e.target.value)}
            required
            fullWidth
          >
            {espacios.map((esp) => (
              <MenuItem key={esp._id} value={esp._id}>
                {esp.nombre} — {esp.modalidad_reserva === 'DIA_COMPLETO' ? 'Día completo' : 'Por horas'}
              </MenuItem>
            ))}
          </TextField>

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
                Capacidad máxima: {espacioActual.capacidad_maxima} personas
              </Typography>

              {espacioActual.reservas_dia?.length > 0 && (
                <Box sx={{ mt: 1 }}>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="caption" fontWeight={700} color="warning.main" display="block">
                    Reservas ya registradas para {fecha}:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8, mt: 0.5 }}>
                    {espacioActual.reservas_dia.map((r) => (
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

          <TextField
            label="Fecha de reserva"
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            required
            fullWidth
            InputLabelProps={{ shrink: true }}
          />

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
            inputProps={{ min: 1, max: espacioActual?.capacidad_maxima || 50 }}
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
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} color="inherit" variant="outlined">
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading || (esDiaCompleto && espacioActual?.estado_disponibilidad === 'RESERVADO')}
          >
            {loading ? <CircularProgress size={20} color="inherit" /> : 'Confirmar reserva'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
