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
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import CloseIcon from '@mui/icons-material/Close';

export default function CategoriaConceptoModal({
  open,
  onClose,
  categoria = null,
  onSuccess,
}) {
  const isEditing = Boolean(categoria?._id);
  const [form, setForm] = useState({
    codigoCategoria: '',
    nombre: '',
    descripcion: '',
    estatus: 'ACTIVO',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setForm({
      codigoCategoria: categoria?.codigoCategoria || '',
      nombre: categoria?.nombre || '',
      descripcion: categoria?.descripcion || '',
      estatus: categoria?.estatus || 'ACTIVO',
    });
  }, [open, categoria]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const url = isEditing
        ? `/api/categorias-conceptos/${categoria._id}`
        : '/api/categorias-conceptos';
      const method = isEditing ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'No se pudo guardar la categoría.');
        setLoading(false);
        return;
      }
      setLoading(false);
      onSuccess?.(data.categoria, isEditing);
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
          <CategoryOutlinedIcon color="primary" />
          <Typography variant="h6" fontWeight={700} component="span">
            {isEditing ? 'Editar categoría' : 'Nueva categoría de concepto'}
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small" aria-label="Cerrar">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            label="Código de categoría"
            value={form.codigoCategoria}
            onChange={handleChange('codigoCategoria')}
            required
            placeholder="Ej. MANTENIMIENTO"
          />

          <TextField
            label="Nombre"
            value={form.nombre}
            onChange={handleChange('nombre')}
            required
            placeholder="Ej. Mantenimiento general"
          />

          <TextField
            label="Descripción"
            multiline
            rows={2}
            value={form.descripcion}
            onChange={handleChange('descripcion')}
            placeholder="Descripción opcional de la categoría..."
          />

          <TextField select label="Estatus" value={form.estatus} onChange={handleChange('estatus')}>
            <MenuItem value="ACTIVO">ACTIVO</MenuItem>
            <MenuItem value="INACTIVO">INACTIVO</MenuItem>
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
