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
  Tabs,
  Tab,
  Skeleton,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  InputAdornment,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import SearchIcon from '@mui/icons-material/Search';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined';
import PageHeroBanner from '@/components/layout/PageHeroBanner';
import AreaComunModal from '@/components/reservaciones/AreaComunModal';
import ElementosEspacioModal from '@/components/reservaciones/ElementosEspacioModal';

export default function AreasComunesAdminPage() {
  const [espacios, setEspacios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroEstatus, setFiltroEstatus] = useState('TODOS');
  const [busqueda, setBusqueda] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [espacioEditando, setEspacioEditando] = useState(null);
  const [espacioElementos, setEspacioElementos] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const fetchEspacios = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/espacios?incluirInactivos=true', { cache: 'no-store' });
      const data = await res.json();
      if (data.ok) setEspacios(data.espacios || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEspacios();
  }, [fetchEspacios]);

  const handleSuccess = (_esp, isEdit) => {
    setToast({
      open: true,
      message: isEdit ? 'Área común actualizada correctamente.' : 'Área común creada y disponible en Reservas.',
      severity: 'success',
    });
    fetchEspacios();
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      const res = await fetch(`/api/espacios/${confirmDelete._id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.ok) {
        setToast({ open: true, message: data.message, severity: 'info' });
        fetchEspacios();
      } else {
        setToast({ open: true, message: data.message || 'No se pudo eliminar.', severity: 'error' });
      }
    } catch {
      setToast({ open: true, message: 'Error de conexión.', severity: 'error' });
    } finally {
      setConfirmDelete(null);
    }
  };

  const getStatusChip = (estatus) => {
    if (estatus === 'MANTENIMIENTO') return { label: 'Mantenimiento', bgcolor: '#F5EBE0', color: '#9A6700' };
    if (estatus === 'INACTIVO') return { label: 'Inactivo', bgcolor: '#FDECEA', color: '#C62828' };
    return { label: 'Activo', bgcolor: '#E6F4EA', color: '#1E7E34' };
  };

  const filtrados = espacios.filter((e) => {
    const matchEstatus = filtroEstatus === 'TODOS' || e.estatus === filtroEstatus;
    const matchText =
      !busqueda.trim() ||
      e.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      (e.subtitulo || '').toLowerCase().includes(busqueda.toLowerCase());
    return matchEstatus && matchText;
  });

  return (
    <Box>
      <PageHeroBanner
        title="Administración de áreas comunes"
        subtitle="Configura los espacios disponibles para reservación en el condominio"
        imageUrl="/images/bannerReservas.jpeg"
      />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Tabs value={filtroEstatus} onChange={(_, val) => setFiltroEstatus(val)} sx={{ bgcolor: '#FFFFFF', borderRadius: 3, px: 1, border: '1px solid #E2E8F0' }}>
            <Tab label="Todos" value="TODOS" />
            <Tab label="Activos" value="ACTIVO" />
            <Tab label="Mantenimiento" value="MANTENIMIENTO" />
            <Tab label="Inactivos" value="INACTIVO" />
          </Tabs>
          <TextField
            placeholder="Buscar área..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" color="action" /></InputAdornment> }}
            sx={{ minWidth: 210 }}
          />
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => { setEspacioEditando(null); setModalOpen(true); }}>
          Nueva área común
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {[1, 2, 3].map((n) => <Skeleton key={n} variant="rounded" height={110} sx={{ borderRadius: 4 }} />)}
        </Box>
      ) : filtrados.length === 0 ? (
        <Card>
          <CardContent sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ mb: 1 }}>No se encontraron áreas comunes</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Crea una nueva área común para que los residentes puedan reservarla.</Typography>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => { setEspacioEditando(null); setModalOpen(true); }}>Crear área común</Button>
          </CardContent>
        </Card>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {filtrados.map((esp) => {
            const st = getStatusChip(esp.estatus);
            return (
              <Card key={esp._id}>
                <CardContent sx={{ p: 2.5, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.2 }}>
                    <Box component="img" src={esp.imagen_url || '/images/toldosPiscina.jpeg'} alt={esp.nombre} sx={{ width: 100, height: 74, borderRadius: 2.5, objectFit: 'cover', flexShrink: 0 }} />
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Typography variant="h4" sx={{ fontSize: '1.05rem', fontWeight: 700 }}>{esp.nombre}</Typography>
                        <Chip label={st.label} size="small" sx={{ bgcolor: st.bgcolor, color: st.color, fontWeight: 700 }} />
                        {esp.elementos?.length > 0 && (
                          <Chip
                            icon={<LayersOutlinedIcon sx={{ fontSize: 14 }} />}
                            label={`${esp.elementos.length} ${esp.elementos.length === 1 ? 'elemento' : 'elementos'}`}
                            size="small"
                            variant="outlined"
                            color="primary"
                          />
                        )}
                      </Box>
                      <Typography variant="body2" color="text.secondary">{esp.subtitulo}</Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 0.6, color: 'text.secondary' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <AccessTimeOutlinedIcon sx={{ fontSize: 15 }} />
                          <Typography variant="caption">{esp.modalidad_reserva === 'DIA_COMPLETO' ? 'Día completo' : `Por horas (${esp.hora_apertura} - ${esp.hora_cierre})`}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <PeopleOutlineIcon sx={{ fontSize: 15 }} />
                          <Typography variant="caption">Capacidad: {esp.capacidad_maxima} pers.</Typography>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, alignSelf: { xs: 'flex-end', sm: 'center' } }}>
                    <Button size="small" variant="outlined" startIcon={<LayersOutlinedIcon />} onClick={() => setEspacioElementos(esp)}>Elementos</Button>
                    <Button size="small" variant="outlined" startIcon={<EditOutlinedIcon />} onClick={() => { setEspacioEditando(esp); setModalOpen(true); }}>Editar</Button>
                    <IconButton color="error" onClick={() => setConfirmDelete(esp)} title="Eliminar / Desactivar"><DeleteOutlineIcon /></IconButton>
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}

      <AreaComunModal open={modalOpen} onClose={() => setModalOpen(false)} espacio={espacioEditando} onSuccess={handleSuccess} />

      <ElementosEspacioModal
        open={Boolean(espacioElementos)}
        onClose={() => setEspacioElementos(null)}
        espacio={espacioElementos}
        onUpdated={fetchEspacios}
      />

      <Dialog open={Boolean(confirmDelete)} onClose={() => setConfirmDelete(null)} PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle fontWeight={700}>¿Eliminar área común?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            ¿Deseas eliminar <strong>{confirmDelete?.nombre}</strong>? Si ya tiene reservaciones registradas, pasará a estado <strong>INACTIVO</strong>.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setConfirmDelete(null)} color="inherit">Cancelar</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Confirmar</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast((p) => ({ ...p, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={toast.severity} variant="filled" sx={{ borderRadius: 3 }}>{toast.message}</Alert>
      </Snackbar>
    </Box>
  );
}

