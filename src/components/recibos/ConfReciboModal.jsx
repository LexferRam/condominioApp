'use client';

import { useState, useEffect } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import CloseIcon from '@mui/icons-material/Close';

function toInputDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export default function ConfReciboModal({ open, onClose, configuracion = null, onSuccess }) {
  const isEditing = Boolean(configuracion?._id);
  const [form, setForm] = useState({
    moneda_base: 'USD',
    moneda_recibo: 'VES',
    fecha_valida_inicio: '',
    estatus: 'PENDIENTE',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setForm({
      moneda_base: configuracion?.moneda_base || 'USD',
      moneda_recibo: configuracion?.moneda_recibo || 'VES',
      fecha_valida_inicio:
        toInputDate(configuracion?.fecha_valida_inicio) || new Date().toISOString().slice(0, 10),
      estatus: configuracion?.estatus || 'PENDIENTE',
    });
  }, [open, configuracion]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const url = isEditing ? `/api/recibos-config/${configuracion._id}` : '/api/recibos-config';
      const method = isEditing ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'No se pudo guardar la configuración.');
        setLoading(false);
        return;
      }
      setLoading(false);
      onSuccess?.(data.configuracion, isEditing, data.conceptosAgregados || 0);
      onClose();
    } catch {
      setError('Error de conexión con el servidor.');
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" PaperProps={{ sx: { borderRadius: 4 } }}>
      <DialogTitle sx={{ pb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
          <SettingsOutlinedIcon color="primary" />
          <Typography variant="h6" fontWeight={700} component="span">
            {isEditing ? 'Editar configuración' : 'Nueva configuración de recibos'}
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small" aria-label="Cerrar">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}

          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            <TextField select label="Moneda base" value={form.moneda_base} onChange={handleChange('moneda_base')}>
              <MenuItem value="USD">USD</MenuItem>
              <MenuItem value="EUR">EUR</MenuItem>
            </TextField>
            <TextField select label="Moneda recibo" value={form.moneda_recibo} onChange={handleChange('moneda_recibo')}>
              <MenuItem value="VES">VES</MenuItem>
              <MenuItem value="USD">USD</MenuItem>
            </TextField>
          </Box>

          <TextField
            label="Fecha válida inicio"
            type="date"
            value={form.fecha_valida_inicio}
            onChange={handleChange('fecha_valida_inicio')}
            InputLabelProps={{ shrink: true }}
            required
          />

          <TextField select label="Estatus" value={form.estatus} onChange={handleChange('estatus')}>
            <MenuItem value="PENDIENTE">PENDIENTE</MenuItem>
            <MenuItem value="VIGENTE">VIGENTE</MenuItem>
            <MenuItem value="CERRADO">CERRADO</MenuItem>
            <MenuItem value="ANULADO">ANULADO</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} color="inherit" variant="outlined">
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={20} color="inherit" /> : isEditing ? 'Guardar' : 'Crear'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
