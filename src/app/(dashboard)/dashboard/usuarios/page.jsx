'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  TextField,
  MenuItem,
  Avatar,
  Skeleton,
  Snackbar,
  Alert,
  InputAdornment,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import SearchIcon from '@mui/icons-material/Search';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import PageHeroBanner from '@/components/layout/PageHeroBanner';
import UsuarioModal from '@/components/admin/UsuarioModal';

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('TODOS');
  const [modalOpen, setModalOpen] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [toast, setToast] = useState({ open: false, message: '' });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [uRes, rRes] = await Promise.all([
        fetch('/api/usuarios', { cache: 'no-store' }),
        fetch('/api/roles?soloActivos=true', { cache: 'no-store' }),
      ]);
      const [uData, rData] = await Promise.all([uRes.json(), rRes.json()]);
      if (uData.ok) setUsuarios(uData.usuarios || []);
      if (rData.ok) setRoles(rData.roles || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSuccess = (_u, isEdit) => {
    setToast({
      open: true,
      message: isEdit ? 'Usuario actualizado correctamente.' : 'Usuario creado exitosamente.',
    });
    fetchData();
  };

  const getStatusStyle = (estatus) => {
    if (estatus === 'INACTIVO') return { bgcolor: '#FDECEA', color: '#C62828' };
    if (estatus === 'BLOQUEADO') return { bgcolor: '#F5EBE0', color: '#9A6700' };
    return { bgcolor: '#E6F4EA', color: '#1E7E34' };
  };

  const filtrados = usuarios.filter((u) => {
    const matchRol = filtroRol === 'TODOS' || u.id_rol?.nombre === filtroRol;
    const text = `${u.nombres} ${u.apellidos} ${u.email}`.toLowerCase();
    const matchText = !busqueda.trim() || text.includes(busqueda.toLowerCase());
    return matchRol && matchText;
  });


  return (
    <Box>
      <PageHeroBanner
        title="Administración de usuarios"
        subtitle="Crea y administra cuentas de propietarios, junta de condominio y administradores"
        imageUrl="/images/bannerReservas.jpeg"
      />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            placeholder="Buscar por nombre o correo..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" color="action" /></InputAdornment> }}
            sx={{ minWidth: 240 }}
          />
          <TextField select label="Filtrar por rol" value={filtroRol} onChange={(e) => setFiltroRol(e.target.value)} sx={{ minWidth: 190 }}>
            <MenuItem value="TODOS">Todos los roles</MenuItem>
            {roles.map((r) => (
              <MenuItem key={r._id} value={r.nombre}>{r.nombre}</MenuItem>
            ))}
          </TextField>
        </Box>

        <Button variant="contained" startIcon={<AddIcon />} onClick={() => { setUsuarioEditando(null); setModalOpen(true); }}>
          Nuevo usuario
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {[1, 2, 3].map((n) => <Skeleton key={n} variant="rounded" height={95} sx={{ borderRadius: 4 }} />)}
        </Box>
      ) : filtrados.length === 0 ? (
        <Card>
          <CardContent sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ mb: 1 }}>No se encontraron usuarios</Typography>
            <Typography variant="body2" color="text.secondary">Prueba ajustando los filtros o crea un nuevo usuario.</Typography>
          </CardContent>
        </Card>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {filtrados.map((u) => {
            const initials = `${u.nombres?.[0] || ''}${u.apellidos?.[0] || ''}`.toUpperCase();
            return (
              <Card key={u._id}>
                <CardContent sx={{ p: 2.5, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ width: 46, height: 46, bgcolor: '#E0F2FE', color: '#0369A1', fontWeight: 700 }}>{initials}</Avatar>
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Typography variant="h4" sx={{ fontSize: '1.05rem', fontWeight: 700 }}>{u.nombres} {u.apellidos}</Typography>
                        <Chip label={u.id_rol?.nombre || 'SIN ROL'} size="small" color="primary" variant="outlined" />
                        <Chip label={u.estatus} size="small" sx={{ ...getStatusStyle(u.estatus), fontWeight: 700 }} />
                      </Box>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 0.6, color: 'text.secondary' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <EmailOutlinedIcon sx={{ fontSize: 15 }} />
                          <Typography variant="caption">{u.email}</Typography>
                        </Box>
                        {u.telefono && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <PhoneOutlinedIcon sx={{ fontSize: 15 }} />
                            <Typography variant="caption">{u.telefono}</Typography>
                          </Box>
                        )}
                      </Box>
                    </Box>
                  </Box>

                  <Button size="small" variant="outlined" startIcon={<EditOutlinedIcon />} onClick={() => { setUsuarioEditando(u); setModalOpen(true); }}>
                    Editar
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}

      <UsuarioModal open={modalOpen} onClose={() => setModalOpen(false)} usuario={usuarioEditando} roles={roles} onSuccess={handleSuccess} />

      <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast({ open: false, message: '' })} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity="success" variant="filled" sx={{ borderRadius: 3 }}>{toast.message}</Alert>
      </Snackbar>
    </Box>
  );
}
