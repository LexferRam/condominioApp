'use client';

import { useState, useEffect, useCallback } from 'react';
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
  IconButton,
  CircularProgress,
  Divider,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined';
import AddIcon from '@mui/icons-material/Add';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CloseIcon from '@mui/icons-material/Close';

const INITIAL_FORM = {
  nombre: '',
  descripcion: '',
  capacidad_maxima: '',
  estatus: 'ACTIVO',
};

export default function ElementosEspacioModal({ open, onClose, espacio = null, onUpdated }) {
  const [elementos, setElementos] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const fetchElementos = useCallback(async () => {
    if (!espacio?._id) return;
    setLoadingList(true);
    try {
      const res = await fetch(`/api/espacios/${espacio._id}/elementos?incluirInactivos=true`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (data.ok) {
        setElementos(data.elementos || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingList(false);
    }
  }, [espacio?._id]);

  useEffect(() => {
    if (open && espacio?._id) {
      setError('');
      setEditandoId(null);
      setForm(INITIAL_FORM);
      fetchElementos();
    }
  }, [open, espacio?._id, fetchElementos]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleStartEdit = (el) => {
    setError('');
    setEditandoId(el._id);
    setForm({
      nombre: el.nombre || '',
      descripcion: el.descripcion || '',
      capacidad_maxima: el.capacidad_maxima ?? '',
      estatus: el.estatus || 'ACTIVO',
    });
  };

  const handleCancelEdit = () => {
    setEditandoId(null);
    setForm(INITIAL_FORM);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!espacio?._id) return;
    setError('');
    setSaving(true);
    try {
      const url = editandoId
        ? `/api/elementos-espacio/${editandoId}`
        : `/api/espacios/${espacio._id}/elementos`;
      const method = editandoId ? 'PATCH' : 'POST';

      const payload = {
        nombre: form.nombre,
        descripcion: form.descripcion,
        estatus: form.estatus,
        capacidad_maxima: form.capacidad_maxima === '' ? null : Number(form.capacidad_maxima),
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'No se pudo guardar el elemento.');
        setSaving(false);
        return;
      }

      setSaving(false);
      setEditandoId(null);
      setForm(INITIAL_FORM);
      await fetchElementos();
      onUpdated?.();
    } catch {
      setError('Error de conexión con el servidor.');
      setSaving(false);
    }
  };

  const handleDelete = async (el) => {
    setError('');
    try {
      const res = await fetch(`/api/elementos-espacio/${el._id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'No se pudo eliminar el elemento.');
        return;
      }
      if (editandoId === el._id) {
        handleCancelEdit();
      }
      await fetchElementos();
      onUpdated?.();
    } catch {
      setError('Error de conexión con el servidor.');
    }
  };

  const getStatusChip = (estatus) => {
    if (estatus === 'MANTENIMIENTO') return { label: 'Mantenimiento', bgcolor: '#F5EBE0', color: '#9A6700' };
    if (estatus === 'INACTIVO') return { label: 'Inactivo', bgcolor: '#FDECEA', color: '#C62828' };
    return { label: 'Activo', bgcolor: '#E6F4EA', color: '#1E7E34' };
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
          <LayersOutlinedIcon color="primary" />
          <Box>
            <Typography variant="h6" fontWeight={700} component="span" display="block" lineHeight={1.2}>
              Elementos de {espacio?.nombre || 'área'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Si agregas elementos, los residentes reservarán por elemento individual.
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} size="small" aria-label="Cerrar">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        {error && <Alert severity="error">{error}</Alert>}

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            p: 2,
            borderRadius: 3,
            bgcolor: '#F8FAFC',
            border: '1px solid #E2E8F0',
            display: 'flex',
            flexDirection: 'column',
            gap: 1.5,
          }}
        >
          <Typography variant="subtitle2" fontWeight={700}>
            {editandoId ? 'Editar elemento' : 'Agregar nuevo elemento'}
          </Typography>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1.3fr 1fr' }, gap: 1.5 }}>
            <TextField
              size="small"
              label="Nombre del elemento"
              value={form.nombre}
              onChange={handleChange('nombre')}
              required
              placeholder="Ej. Toldo 1, Parrillera A"
            />
            <TextField
              size="small"
              select
              label="Estatus"
              value={form.estatus}
              onChange={handleChange('estatus')}
            >
              <MenuItem value="ACTIVO">Activo</MenuItem>
              <MenuItem value="MANTENIMIENTO">Mantenimiento</MenuItem>
              <MenuItem value="INACTIVO">Inactivo</MenuItem>
            </TextField>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1.5fr 1fr' }, gap: 1.5 }}>
            <TextField
              size="small"
              label="Descripción (opcional)"
              value={form.descripcion}
              onChange={handleChange('descripcion')}
              placeholder="Ubicación o detalle..."
            />
            <TextField
              size="small"
              label="Capacidad (opcional)"
              type="number"
              value={form.capacidad_maxima}
              onChange={handleChange('capacidad_maxima')}
              inputProps={{ min: 1 }}
              placeholder={`Default: ${espacio?.capacidad_maxima || 20}`}
            />
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            {editandoId && (
              <Button size="small" color="inherit" onClick={handleCancelEdit}>
                Cancelar edición
              </Button>
            )}
            <Button
              type="submit"
              size="small"
              variant="contained"
              startIcon={editandoId ? <EditOutlinedIcon /> : <AddIcon />}
              disabled={saving}
            >
              {saving ? <CircularProgress size={16} color="inherit" /> : editandoId ? 'Guardar' : 'Agregar elemento'}
            </Button>
          </Box>
        </Box>

        <Divider />

        <Box>
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.2 }}>
            Elementos configurados ({elementos.length})
          </Typography>

          {loadingList ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
              <CircularProgress size={26} />
            </Box>
          ) : elementos.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
              No hay elementos registrados. Actualmente este espacio se reserva como área única.
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
              {elementos.map((el) => {
                const st = getStatusChip(el.estatus);
                return (
                  <Box
                    key={el._id}
                    sx={{
                      p: 1.5,
                      borderRadius: 2.5,
                      border: '1px solid #E2E8F0',
                      bgcolor: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1.5,
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Typography variant="body2" fontWeight={700}>{el.nombre}</Typography>
                        <Chip label={st.label} size="small" sx={{ bgcolor: st.bgcolor, color: st.color, fontWeight: 700, height: 22 }} />
                      </Box>
                      {(el.descripcion || el.capacidad_maxima) && (
                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.3 }}>
                          {[el.descripcion, el.capacidad_maxima ? `Capacidad: ${el.capacidad_maxima} pers.` : null]
                            .filter(Boolean)
                            .join(' • ')}
                        </Typography>
                      )}
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
                      <IconButton size="small" onClick={() => handleStartEdit(el)} title="Editar elemento">
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" color="error" onClick={() => handleDelete(el)} title="Eliminar / Desactivar">
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} variant="outlined" color="inherit">Cerrar</Button>
      </DialogActions>
    </Dialog>
  );
}
