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
  CircularProgress,
  IconButton,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import CloseIcon from '@mui/icons-material/Close';

const IMAGENES_PREDEFINIDAS = [
  { label: 'Piscina', value: '/images/toldosPiscina.jpeg' },
  { label: 'Cancha de tenis', value: '/images/canchaTennis1.jpeg' },
  { label: 'Salón de usos múltiples / Social', value: '/images/bannerReservas.jpeg' },
  { label: 'Parrillera', value: '/images/parrillera1.jpeg' },
];

const ICONOS = [
  { label: 'Piscina / Agua', value: 'pool' },
  { label: 'Salón / Reuniones', value: 'salon' },
  { label: 'Parrillera / Aire libre', value: 'grill' },
  { label: 'Deporte / Cancha', value: 'sport' },
  { label: 'General', value: 'default' },
];

export default function AreaComunModal({ open, onClose, espacio = null, onSuccess }) {
  const isEditing = Boolean(espacio?._id);
  const [form, setForm] = useState({
    nombre: '',
    subtitulo: '',
    descripcion: '',
    imagen_url: '/images/toldosPiscina.jpeg',
    icono: 'default',
    modalidad_reserva: 'POR_HORAS',
    hora_apertura: '08:00',
    hora_cierre: '22:00',
    capacidad_maxima: 20,
    estatus: 'ACTIVO',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setError('');
      setForm({
        nombre: espacio?.nombre || '',
        subtitulo: espacio?.subtitulo || '',
        descripcion: espacio?.descripcion || '',
        imagen_url: espacio?.imagen_url || '/images/toldosPiscina.jpeg',
        icono: espacio?.icono || 'default',
        modalidad_reserva: espacio?.modalidad_reserva || 'POR_HORAS',
        hora_apertura: espacio?.hora_apertura || '08:00',
        hora_cierre: espacio?.hora_cierre || '22:00',
        capacidad_maxima: espacio?.capacidad_maxima || 20,
        estatus: espacio?.estatus || 'ACTIVO',
      });
    }
  }, [open, espacio]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const url = isEditing ? `/api/espacios/${espacio._id}` : '/api/espacios';
      const method = isEditing ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, capacidad_maxima: Number(form.capacidad_maxima) || 1 }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'No se pudo guardar el área común.');
        setLoading(false);
        return;
      }
      setLoading(false);
      setForm({
        nombre: '',
        subtitulo: '',
        descripcion: '',
        imagen_url: '/images/toldosPiscina.jpeg',
        icono: 'default',
        modalidad_reserva: 'POR_HORAS',
        hora_apertura: '08:00',
        hora_cierre: '22:00',
        capacidad_maxima: 20,
        estatus: 'ACTIVO',
      });
      setError('');
      onSuccess?.(data.espacio, isEditing);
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
          <SettingsOutlinedIcon color="primary" />
          <Typography variant="h6" fontWeight={700} component="span">
            {isEditing ? 'Editar área común' : 'Nueva área común'}
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small" aria-label="Cerrar">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, overflowY: 'auto' }}>
          {error && <Alert severity="error">{error}</Alert>}

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <TextField label="Nombre del área" value={form.nombre} onChange={handleChange('nombre')} required placeholder="Ej. Cancha de tenis" />
            <TextField label="Subtítulo / Categoría" value={form.subtitulo} onChange={handleChange('subtitulo')} placeholder="Ej. Área deportiva" />
          </Box>

          <TextField label="Descripción" multiline rows={2} value={form.descripcion} onChange={handleChange('descripcion')} placeholder="Detalles, normas o equipamiento del espacio..." />

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <TextField select label="Modalidad de reserva" value={form.modalidad_reserva} onChange={handleChange('modalidad_reserva')}>
              <MenuItem value="POR_HORAS">Por bloques de horario</MenuItem>
              <MenuItem value="DIA_COMPLETO">Día completo</MenuItem>
            </TextField>
            <TextField label="Capacidad máxima (personas)" type="number" value={form.capacidad_maxima} onChange={handleChange('capacidad_maxima')} inputProps={{ min: 1 }} required />
          </Box>

          {form.modalidad_reserva === 'POR_HORAS' && (
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <TextField label="Hora apertura" type="time" value={form.hora_apertura} onChange={handleChange('hora_apertura')} InputLabelProps={{ shrink: true }} />
              <TextField label="Hora cierre" type="time" value={form.hora_cierre} onChange={handleChange('hora_cierre')} InputLabelProps={{ shrink: true }} />
            </Box>
          )}

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <TextField select label="Ícono" value={form.icono} onChange={handleChange('icono')}>
              {ICONOS.map((ic) => <MenuItem key={ic.value} value={ic.value}>{ic.label}</MenuItem>)}
            </TextField>
            <TextField select label="Estatus" value={form.estatus} onChange={handleChange('estatus')}>
              <MenuItem value="ACTIVO">Activo (Visible para reservar)</MenuItem>
              <MenuItem value="MANTENIMIENTO">En mantenimiento</MenuItem>
              <MenuItem value="INACTIVO">Inactivo (Oculto)</MenuItem>
            </TextField>
          </Box>

          <TextField select label="Imagen del área" value={form.imagen_url} onChange={handleChange('imagen_url')}>
            {IMAGENES_PREDEFINIDAS.map((img) => <MenuItem key={img.value} value={img.value}>{img.label}</MenuItem>)}
          </TextField>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} color="inherit" variant="outlined">Cancelar</Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={20} color="inherit" /> : isEditing ? 'Guardar cambios' : 'Crear área'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

