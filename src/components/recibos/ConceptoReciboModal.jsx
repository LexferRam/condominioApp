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
  ToggleButton,
  ToggleButtonGroup,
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
  const [modo, setModo] = useState('NUEVO');
  const [conceptosExistentes, setConceptosExistentes] = useState([]);
  const [conceptoExistenteId, setConceptoExistenteId] = useState('');
  const [form, setForm] = useState({
    id_categoria: '',
    cod_concepto: '',
    nombre: '',
    descripcion: '',
    monto_dolar: '',
    tipo_concepto: 'POR_DEFECTO',
    pos_recibo: 1,
  });
  const [categoriasDisponibles, setCategoriasDisponibles] = useState(categorias);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingCodigo, setLoadingCodigo] = useState(false);

  useEffect(() => {
    setCategoriasDisponibles(categorias);
  }, [categorias]);

  useEffect(() => {
    if (!open) return;
    setError('');
    setModo('NUEVO');
    setConceptoExistenteId('');
    setForm({
      id_categoria: concepto?.id_categoria?._id || concepto?.id_categoria || '',
      cod_concepto: concepto?.cod_concepto || '',
      nombre: concepto?.nombre || '',
      descripcion: concepto?.descripcion || '',
      monto_dolar: concepto?.monto_dolar !== undefined ? String(concepto.monto_dolar) : '',
      tipo_concepto:
        concepto?.tipo_concepto === 'DEFECTO'
          ? 'POR_DEFECTO'
          : concepto?.tipo_concepto || 'POR_DEFECTO',
      pos_recibo: concepto?.pos_recibo || nextPos || 1,
    });

    fetch('/api/categorias-conceptos', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.ok && Array.isArray(data.categorias)) {
          setCategoriasDisponibles(data.categorias.filter((c) => c.estatus === 'ACTIVO'));
        }
      })
      .catch(() => {});

    if (!concepto?._id && configId) {
      fetch(`/api/recibos-config/${configId}/conceptos?existentes=true`, { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.ok && Array.isArray(data.conceptosExistentes)) {
            setConceptosExistentes(data.conceptosExistentes);
          }
        })
        .catch(() => {});
    }
  }, [open, concepto, configId, nextPos]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleModoChange = (_e, newModo) => {
    if (!newModo) return;
    setError('');
    setModo(newModo);
    setConceptoExistenteId('');
    setForm({
      id_categoria: '',
      cod_concepto: '',
      nombre: '',
      descripcion: '',
      monto_dolar: '',
      tipo_concepto: 'POR_DEFECTO',
      pos_recibo: nextPos || 1,
    });
  };

  const handleSelectExistente = (e) => {
    const selectedId = e.target.value;
    setConceptoExistenteId(selectedId);
    const elegido = conceptosExistentes.find((item) => item._id === selectedId);
    if (!elegido) return;

    const catId = elegido.id_categoria?._id || elegido.id_categoria || '';
    if (
      elegido.id_categoria?._id
      && !categoriasDisponibles.some((c) => c._id === elegido.id_categoria._id)
    ) {
      setCategoriasDisponibles((prev) => [...prev, elegido.id_categoria]);
    }

    setForm({
      id_categoria: catId,
      cod_concepto: elegido.cod_concepto || '',
      nombre: elegido.nombre || '',
      descripcion: elegido.descripcion || '',
      monto_dolar: elegido.monto_dolar !== undefined ? String(elegido.monto_dolar) : '',
      tipo_concepto:
        elegido.tipo_concepto === 'DEFECTO'
          ? 'POR_DEFECTO'
          : elegido.tipo_concepto || 'POR_DEFECTO',
      pos_recibo: nextPos || elegido.pos_recibo || 1,
    });
  };

  const handleCategoriaChange = async (e) => {
    const idCategoria = e.target.value;
    setForm((prev) => ({ ...prev, id_categoria: idCategoria, cod_concepto: '' }));
    if (!idCategoria || isEditing || modo === 'EXISTENTE') return;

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
    if (!isEditing && modo === 'EXISTENTE' && !conceptoExistenteId) {
      setError('Debe seleccionar un concepto existente.');
      return;
    }
    if ((isEditing || modo === 'NUEVO') && !form.id_categoria) {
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
          modo: isEditing ? undefined : modo,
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

  const esExistente = !isEditing && modo === 'EXISTENTE';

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

          {!isEditing && (
            <ToggleButtonGroup
              value={modo}
              exclusive
              onChange={handleModoChange}
              fullWidth
              size="small"
              color="primary"
            >
              <ToggleButton value="NUEVO" sx={{ fontWeight: 700 }}>
                Concepto nuevo
              </ToggleButton>
              <ToggleButton value="EXISTENTE" sx={{ fontWeight: 700 }}>
                Concepto existente
              </ToggleButton>
            </ToggleButtonGroup>
          )}

          {esExistente && (
            <TextField
              select
              label="Seleccionar concepto existente"
              value={conceptoExistenteId}
              onChange={handleSelectExistente}
              required
              helperText={
                conceptosExistentes.length === 0
                  ? 'No hay otros conceptos existentes disponibles para agregar.'
                  : 'Al seleccionar un concepto, solo podrás modificar el monto.'
              }
            >
              {conceptosExistentes.map((item) => (
                <MenuItem key={item._id} value={item._id}>
                  {item.cod_concepto} · {item.nombre} ({item.tipo_concepto})
                </MenuItem>
              ))}
            </TextField>
          )}

          <TextField
            select
            label="Categoría"
            value={form.id_categoria}
            onChange={handleCategoriaChange}
            required={!esExistente}
            disabled={isEditing || esExistente}
            helperText={
              esExistente
                ? 'Categoría del concepto seleccionado'
                : categoriasDisponibles.length === 0
                  ? 'No hay categorías activas. Crea una primero en Categorías de conceptos.'
                  : 'Selecciona una categoría existente para generar el código.'
            }
          >
            {esExistente && <MenuItem value="">Sin categoría</MenuItem>}
            {categoriasDisponibles.map((cat) => (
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
              disabled={esExistente}
              placeholder="Ej. MANT-001"
              helperText="Autogenerado por categoría"
            />
            <TextField
              label="Nombre del concepto"
              value={form.nombre}
              onChange={handleChange('nombre')}
              required
              InputProps={{ readOnly: esExistente }}
              disabled={esExistente}
              placeholder="Ej. Mantenimiento de áreas comunes"
            />
          </Box>

          <TextField
            label="Descripción"
            multiline
            rows={2}
            value={form.descripcion}
            onChange={handleChange('descripcion')}
            InputProps={{ readOnly: esExistente }}
            disabled={esExistente}
            placeholder="Detalle opcional para el aviso de cobro..."
          />

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2 }}>
            <TextField
              select
              label="Tipo de concepto"
              value={form.tipo_concepto}
              onChange={handleChange('tipo_concepto')}
              disabled={esExistente}
            >
              <MenuItem value="POR_DEFECTO">POR_DEFECTO</MenuItem>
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
              disabled={esExistente}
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
