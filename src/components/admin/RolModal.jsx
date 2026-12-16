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
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import CloseIcon from '@mui/icons-material/Close';

export default function RolModal({ open, onClose, rol = null, onSuccess }) {
  const isEditing = Boolean(rol?._id);
  const [nombre, setNombre] = useState('');
  const [estatus, setEstatus] = useState('ACTIVO');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setError('');
      setNombre(rol?.nombre || '');
      setEstatus(rol?.estatus || 'ACTIVO');
    }
  }, [open, rol]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const url = isEditing ? `/api/roles/${rol._id}` : '/api/roles';
      const method = isEditing ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, estatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'No se pudo guardar el rol.');
        setLoading(false);
        return;
      }
      setLoading(false);
      onSuccess?.(data.rol, isEditing);
      onClose();
    } catch {
      setError('Error de conexión con el servidor.');
      setLoading(false);
    }
  };

  const esAdminBase = rol?.nombre === 'ADMINISTRADOR';

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      fullScreen={isMobile}
      PaperProps={{ sx: { borderRadius: { xs: 0, sm: 4 } } }}
    >
      <DialogTitle sx={{ pb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
          <SecurityOutlinedIcon color="primary" />
          <Typography variant="h6" fontWeight={700} component="span">
            {isEditing ? 'Editar rol' : 'Nuevo rol'}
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
            label="Nombre del rol"
            value={nombre}
            onChange={(e) => setNombre(e.target.value.toUpperCase())}
            placeholder="Ej. CONSERJE o SEGURIDAD"
            disabled={esAdminBase}
            helperText="Se guardará en mayúsculas (espacios reemplazados por _)"
            required
            fullWidth
          />

          <TextField
            select
            label="Estatus"
            value={estatus}
            onChange={(e) => setEstatus(e.target.value)}
            disabled={esAdminBase}
            fullWidth
          >
            <MenuItem value="ACTIVO">Activo</MenuItem>
            <MenuItem value="INACTIVO">Inactivo</MenuItem>
          </TextField>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} color="inherit" variant="outlined">
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={20} color="inherit" /> : isEditing ? 'Guardar' : 'Crear rol'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
