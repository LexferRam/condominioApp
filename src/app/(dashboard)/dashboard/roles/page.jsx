'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Tabs,
  Tab,
  Skeleton,
  Snackbar,
  Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import PageHeroBanner from '@/components/layout/PageHeroBanner';
import RolModal from '@/components/admin/RolModal';

export default function RolesPage() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('TODOS');
  const [modalOpen, setModalOpen] = useState(false);
  const [rolEditando, setRolEditando] = useState(null);
  const [toast, setToast] = useState({ open: false, message: '' });

  const fetchRoles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/roles', { cache: 'no-store' });
      const data = await res.json();
      if (data.ok) setRoles(data.roles || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const handleSuccess = (_rol, isEdit) => {
    setToast({ open: true, message: isEdit ? 'Rol actualizado correctamente.' : 'Rol creado exitosamente.' });
    fetchRoles();
  };

  const filtrados = roles.filter((r) => filtro === 'TODOS' || r.estatus === filtro);

  return (
    <Box>
      <PageHeroBanner
        title="Administración de roles"
        subtitle="Gestiona los perfiles de acceso y permisos del condominio"
        imageUrl="/images/bannerReservas.jpeg"
      />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 3 }}>
        <Tabs value={filtro} onChange={(_, v) => setFiltro(v)} sx={{ bgcolor: '#FFFFFF', borderRadius: 3, px: 1, border: '1px solid #E2E8F0' }}>
          <Tab label="Todos" value="TODOS" />
          <Tab label="Activos" value="ACTIVO" />
          <Tab label="Inactivos" value="INACTIVO" />
        </Tabs>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => { setRolEditando(null); setModalOpen(true); }}>
          Nuevo rol
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {[1, 2, 3].map((n) => <Skeleton key={n} variant="rounded" height={86} sx={{ borderRadius: 4 }} />)}
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {filtrados.map((rol) => (
            <Card key={rol._id}>
              <CardContent sx={{ p: 2.5, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ width: 44, height: 44, borderRadius: 2.5, bgcolor: '#E0F2FE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <SecurityOutlinedIcon color="primary" />
                  </Box>
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Typography variant="h4" sx={{ fontSize: '1.05rem', fontWeight: 700 }}>{rol.nombre}</Typography>
                      <Chip
                        label={rol.estatus}
                        size="small"
                        sx={{
                          bgcolor: rol.estatus === 'ACTIVO' ? '#E6F4EA' : '#FDECEA',
                          color: rol.estatus === 'ACTIVO' ? '#1E7E34' : '#C62828',
                          fontWeight: 700,
                        }}
                      />
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, mt: 0.4, color: 'text.secondary' }}>
                      <PeopleOutlineIcon sx={{ fontSize: 15 }} />
                      <Typography variant="caption">{rol.usuariosCount || 0} usuarios asignados</Typography>
                    </Box>
                  </Box>
                </Box>

                <Button size="small" variant="outlined" startIcon={<EditOutlinedIcon />} onClick={() => { setRolEditando(rol); setModalOpen(true); }}>
                  Editar
                </Button>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      <RolModal open={modalOpen} onClose={() => setModalOpen(false)} rol={rolEditando} onSuccess={handleSuccess} />

      <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast({ open: false, message: '' })} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity="success" variant="filled" sx={{ borderRadius: 3 }}>{toast.message}</Alert>
      </Snackbar>
    </Box>
  );
}
