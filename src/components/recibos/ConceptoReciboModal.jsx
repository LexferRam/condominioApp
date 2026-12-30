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
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import CloseIcon from '@mui/icons-material/Close';

export default function ConceptoReciboModal({
  open,
  onClose,
  configId,
  concepto = null,
  categorias = [],
  nextPos = 1,
  onSuccess,
}) {
  const isEditing = Boolean(concepto?._id);
  const [form, setForm] = useState({
    id_categoria: '',
    cod_concepto: '',
    nombre: '',
    descripcion: '',
    monto_dolar: '',
    tipo_concepto: 'DEFECTO',
    pos_recibo: 1,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingCodigo, setLoadingCodigo] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setForm({
      id_categoria: concepto?.id_categoria?._id || concepto?.id_categoria || '',
      cod_concepto: concepto?.cod_concepto || '',
      nombre: concepto?.nombre || '',
      descripcion: concepto?.descripcion || '',
      monto_dolar: concepto?.monto_dolar !== undefined ? String(concepto.monto_dolar) : '',
      tipo_concepto: concepto?.tipo_concepto || 'DEFECTO',
      pos_recibo: concepto?.pos_recibo || nextPos || 1,
    });
  }, [open, concepto, nextPos]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleCategoriaChange = async (e) => {
    const idCategoria = e.target.value;
    setForm((prev) => ({ ...prev, id_categoria: idCategoria, cod_concepto: '' }));
    if (!idCategoria || isEditing) return;

    setLoadingCodigo(true);
    try {
      const res = await fetch(
        `/api/recibos-config/${configId}/conceptos?id_categoria=${encodeURIComponent(idCategoria)}`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (res.ok && data.cod_concepto) {
        setForm((prev) => ({ ...prev, cod_concepto: data.cod_concepto }));
      }
    } catch {
      // El backend también genera el código al guardar
    } finally {
      setLoadingCodigo(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.id_categoria) {
      setError('Debe seleccionar una categoría.');
      return;
    }
    setLoading(true);
    try {
      const url = isEditing
        ? `/api/conceptos-recibo/${concepto._id}`
        : `/api/recibos-config/${configId}/conceptos`;
      const method = isEditing ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          monto_dolar: Number(form.monto_dolar) || 0,
          pos_recibo: Number(form.pos_recibo) || 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'No se pudo guardar el concepto.');
        setLoading(false);
        return;
      }
      setLoading(false);
      onSuccess?.(data.concepto, isEditing);
      onClose();
    } catch {
      setError('Error de conexión con el servidor.');
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 4 } }}>
      <DialogTitle sx={{ pb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
          <ReceiptLongOutlinedIcon color="primary" />
          <Typography variant="h6" fontWeight={700} component="span">
            {isEditing ? 'Editar concepto' : 'Agregar concepto al recibo'}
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
            select
            label="Categoría"
            value={form.id_categoria}
            onChange={handleCategoriaChange}
            required
            disabled={isEditing}
            helperText={
              categorias.length === 0
                ? 'No hay categorías activas. Crea una primero en Categorías de conceptos.'
                : 'Selecciona primero la categoría para generar el código.'
            }
          >
            {categorias.map((cat) => (
              <MenuItem key={cat._id} value={cat._id}>
                {cat.codigoCategoria} · {cat.nombre}
              </MenuItem>
            ))}
          </TextField>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 2fr' }, gap: 2 }}>
            <TextField
              label="Código"
              value={loadingCodigo ? 'Generando...' : form.cod_concepto}
              required
              InputProps={{ readOnly: true }}
              placeholder="Ej. MANT-001"
              helperText="Autogenerado por categoría"
            />
            <TextField
              label="Nombre del concepto"
              value={form.nombre}
              onChange={handleChange('nombre')}
              required
              placeholder="Ej. Mantenimiento de áreas comunes"
            />
          </Box>

          <TextField
            label="Descripción"
            multiline
            rows={2}
            value={form.descripcion}
            onChange={handleChange('descripcion')}
            placeholder="Detalle opcional para el aviso de cobro..."
          />

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2 }}>
            <TextField
              select
              label="Tipo de concepto"
              value={form.tipo_concepto}
              onChange={handleChange('tipo_concepto')}
            >
              <MenuItem value="DEFECTO">DEFECTO</MenuItem>
              <MenuItem value="EXTRAORDINARIO">EXTRAORDINARIO</MenuItem>
              <MenuItem value="CUOTA_ESPECIAL">CUOTA_ESPECIAL</MenuItem>
              <MenuItem value="FONDOS">FONDOS</MenuItem>
            </TextField>

            <TextField
              label="Monto ($ USD)"
              type="number"
              value={form.monto_dolar}
              onChange={handleChange('monto_dolar')}
              inputProps={{ min: 0, step: '0.01' }}
              required
            />

            <TextField
              label="Posición en recibo"
              type="number"
              value={form.pos_recibo}
              onChange={handleChange('pos_recibo')}
              inputProps={{ min: 1 }}
              required
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} color="inherit" variant="outlined">
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={loading || loadingCodigo}>
            {loading ? <CircularProgress size={20} color="inherit" /> : isEditing ? 'Guardar' : 'Agregar'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
