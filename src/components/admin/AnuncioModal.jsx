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
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import CloseIcon from '@mui/icons-material/Close';

function toInputDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export default function AnuncioModal({
  open,
  onClose,
  anuncio = null,
  tiposAnuncio = [],
  estatusEventos = [],
  onSuccess,
}) {
  const isEditing = Boolean(anuncio?._id);
  const [form, setForm] = useState({
    nombre: '',
    id_tipo: '',
    estatus_evento: '',
    descripcion: '',
    lugar_evento: '',
    fecha_evento: '',
    horario_evento: '',
    fecha_inicio_anuncio: '',
    fecha_fin_anuncio: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    const hoy = new Date().toISOString().slice(0, 10);
    setForm({
      nombre: anuncio?.nombre || '',
      id_tipo: anuncio?.id_tipo?._id || tiposAnuncio[0]?._id || '',
      estatus_evento: anuncio?.estatus_evento?._id || estatusEventos[0]?._id || '',
      descripcion: anuncio?.descripcion || '',
      lugar_evento: anuncio?.lugar_evento || '',
      fecha_evento: toInputDate(anuncio?.fecha_evento),
      horario_evento: anuncio?.horario_evento || '',
      fecha_inicio_anuncio: toInputDate(anuncio?.fecha_inicio_anuncio) || hoy,
      fecha_fin_anuncio: toInputDate(anuncio?.fecha_fin_anuncio) || hoy,
    });
  }, [open, anuncio, tiposAnuncio, estatusEventos]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const url = isEditing ? `/api/anuncios/${anuncio._id}` : '/api/anuncios';
      const method = isEditing ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'No se pudo guardar el anuncio.');
        setLoading(false);
        return;
      }
      setLoading(false);
      onSuccess?.(data.anuncio, isEditing);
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
      <DialogTitle
        sx={{
          pb: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
          <CampaignOutlinedIcon color="primary" />
          <Typography variant="h6" fontWeight={700} component="span">
            {isEditing ? 'Editar anuncio' : 'Nuevo anuncio'}
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small" aria-label="Cerrar">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}
      >
        <DialogContent
          dividers
          sx={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, overflowY: 'auto' }}
        >
          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            label="Nombre del anuncio"
            value={form.nombre}
            onChange={handleChange('nombre')}
            required
            placeholder="Ej. Asamblea ordinaria de propietarios"
          />

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <TextField
              select
              label="Tipo de anuncio"
              value={form.id_tipo}
              onChange={handleChange('id_tipo')}
              required
            >
              {tiposAnuncio.map((tipo) => (
                <MenuItem key={tipo._id} value={tipo._id}>
                  {tipo.nombre}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="Estatus del evento"
              value={form.estatus_evento}
              onChange={handleChange('estatus_evento')}
              required
            >
              {estatusEventos.map((est) => (
                <MenuItem key={est._id} value={est._id}>
                  {est.nombre}
                </MenuItem>
              ))}
            </TextField>
          </Box>

          <TextField
            label="Descripción"
            multiline
            rows={3}
            value={form.descripcion}
            onChange={handleChange('descripcion')}
            placeholder="Detalle del comunicado, evento o jornada..."
          />

          <TextField
            label="Lugar del evento"
            value={form.lugar_evento}
            onChange={handleChange('lugar_evento')}
            placeholder="Ej. Salón social / Área de piscina"
          />

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <TextField
              label="Fecha del evento"
              type="date"
              value={form.fecha_evento}
              onChange={handleChange('fecha_evento')}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Horario del evento"
              value={form.horario_evento}
              onChange={handleChange('horario_evento')}
              placeholder="Ej. 18:00 - 20:00"
            />
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <TextField
              label="Inicio de publicación"
              type="date"
              value={form.fecha_inicio_anuncio}
              onChange={handleChange('fecha_inicio_anuncio')}
              InputLabelProps={{ shrink: true }}
              required
            />
            <TextField
              label="Fin de publicación"
              type="date"
              value={form.fecha_fin_anuncio}
              onChange={handleChange('fecha_fin_anuncio')}
              InputLabelProps={{ shrink: true }}
              required
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} color="inherit" variant="outlined">
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? (
              <CircularProgress size={20} color="inherit" />
            ) : isEditing ? (
              'Guardar cambios'
            ) : (
              'Crear anuncio'
            )}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
