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
  Divider,
  CircularProgress,
  IconButton,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import PersonAddAlt1OutlinedIcon from '@mui/icons-material/PersonAddAlt1Outlined';
import CloseIcon from '@mui/icons-material/Close';

export default function UsuarioModal({ open, onClose, usuario = null, roles = [], onSuccess }) {
  const isEditing = Boolean(usuario?._id);
  const [form, setForm] = useState({
    nombres: '',
    apellidos: '',
    email: '',
    telefono: '',
    password: '',
    id_rol: '',
    estatus: 'ACTIVO',
    edificio: '',
    piso: '',
    apto: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setError('');
      const defaultRol = roles.find((r) => r.nombre === 'PROPIETARIO') || roles[0];
      setForm({
        nombres: usuario?.nombres || '',
        apellidos: usuario?.apellidos || '',
        email: usuario?.email || '',
        telefono: usuario?.telefono || '',
        password: '',
        id_rol: usuario?.id_rol?._id || defaultRol?._id || '',
        estatus: usuario?.estatus || 'ACTIVO',
        edificio: '',
        piso: '',
        apto: '',
      });
    }
  }, [open, usuario, roles]);

  const handleChange = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  const rolSeleccionado = roles.find((r) => r._id === form.id_rol);
  const esPropietario = rolSeleccionado?.nombre === 'PROPIETARIO';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const url = isEditing ? `/api/usuarios/${usuario._id}` : '/api/usuarios';
      const method = isEditing ? 'PATCH' : 'POST';
      const payload = { ...form };
      if (isEditing && !payload.password) delete payload.password;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'No se pudo guardar el usuario.');
        setLoading(false);
        return;
      }
      setLoading(false);
      onSuccess?.(data.usuario, isEditing);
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
          <PersonAddAlt1OutlinedIcon color="primary" />
          <Typography variant="h6" fontWeight={700} component="span">
            {isEditing ? 'Editar usuario' : 'Nuevo usuario'}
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
            <TextField label="Nombres" value={form.nombres} onChange={handleChange('nombres')} required />
            <TextField label="Apellidos" value={form.apellidos} onChange={handleChange('apellidos')} required />
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <TextField label="Correo electrónico" type="email" value={form.email} onChange={handleChange('email')} disabled={isEditing} required />
            <TextField label="Teléfono" value={form.telefono} onChange={handleChange('telefono')} placeholder="+58 412-0000000" />
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <TextField select label="Rol" value={form.id_rol} onChange={handleChange('id_rol')} required>
              {roles.map((r) => (
                <MenuItem key={r._id} value={r._id}>{r.nombre}</MenuItem>
              ))}
            </TextField>

            {isEditing ? (
              <TextField select label="Estatus" value={form.estatus} onChange={handleChange('estatus')}>
                <MenuItem value="ACTIVO">Activo</MenuItem>
                <MenuItem value="INACTIVO">Inactivo</MenuItem>
                <MenuItem value="BLOQUEADO">Bloqueado</MenuItem>
              </TextField>
            ) : (
              <TextField
                label="Contraseña inicial"
                type="password"
                value={form.password}
                onChange={handleChange('password')}
                inputProps={{ minLength: 6 }}
                required
              />
            )}
          </Box>

          {isEditing && (
            <TextField
              label="Nueva contraseña (opcional)"
              type="password"
              value={form.password}
              onChange={handleChange('password')}
              helperText="Déjalo vacío para mantener la contraseña actual"
            />
          )}

          {!isEditing && esPropietario && (
            <Box sx={{ p: 2, borderRadius: 2.5, bgcolor: '#F1F6FA', border: '1px solid #E2E8F0' }}>
              <Typography variant="subtitle2" fontWeight={700} color="primary.dark" sx={{ mb: 1 }}>
                Datos del inmueble (opcional)
              </Typography>
              <Divider sx={{ mb: 1.5 }} />
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 1.5 }}>
                <TextField label="Edificio / Torre" value={form.edificio} onChange={handleChange('edificio')} placeholder="Torre A" />
                <TextField label="Piso" value={form.piso} onChange={handleChange('piso')} placeholder="3" />
                <TextField label="Apto / Casa" value={form.apto} onChange={handleChange('apto')} placeholder="3-B" />
              </Box>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} color="inherit" variant="outlined">Cancelar</Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={20} color="inherit" /> : isEditing ? 'Guardar cambios' : 'Crear usuario'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

