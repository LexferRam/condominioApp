'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Paper,
  Skeleton,
  Snackbar,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import SearchIcon from '@mui/icons-material/Search';
import PageHeroBanner from '@/components/layout/PageHeroBanner';
import AnuncioModal from '@/components/admin/AnuncioModal';

function formatFecha(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toISOString().slice(0, 10).split('-').reverse().join('/');
}

const ESTATUS_STYLES = {
  IMPORTANTE: { bgcolor: '#FDECEA', color: '#C62828' },
  VIGENTE: { bgcolor: '#E6F4EA', color: '#1E7E34' },
  CONFIRMADO: { bgcolor: '#E0F2FE', color: '#0369A1' },
  'POR CONFIRMAR': { bgcolor: '#F5EBE0', color: '#9A6700' },
  PROXIMO: { bgcolor: '#EDE9FE', color: '#5B21B6' },
  PROGRAMADA: { bgcolor: '#F1F5F9', color: '#334155' },
};

export default function AnunciosAdminPage() {
  const [anuncios, setAnuncios] = useState([]);
  const [tiposAnuncio, setTiposAnuncio] = useState([]);
  const [estatusEventos, setEstatusEventos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroTipo, setFiltroTipo] = useState('TODOS');
  const [busqueda, setBusqueda] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [anuncioEditando, setAnuncioEditando] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const fetchAnuncios = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/anuncios', { cache: 'no-store' });
      const data = await res.json();
      if (data.ok) {
        setAnuncios(data.anuncios || []);
        setTiposAnuncio(data.tiposAnuncio || []);
        setEstatusEventos(data.estatusEventos || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnuncios();
  }, [fetchAnuncios]);

  const handleSuccess = (_anuncio, isEdit) => {
    setToast({
      open: true,
      message: isEdit ? 'Anuncio actualizado correctamente.' : 'Anuncio creado exitosamente.',
      severity: 'success',
    });
    fetchAnuncios();
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      const res = await fetch(`/api/anuncios/${confirmDelete._id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.ok) {
        setToast({ open: true, message: data.message, severity: 'info' });
        fetchAnuncios();
      } else {
        setToast({
          open: true,
          message: data.message || 'No se pudo eliminar el anuncio.',
          severity: 'error',
        });
      }
    } catch {
      setToast({ open: true, message: 'Error de conexión.', severity: 'error' });
    } finally {
      setConfirmDelete(null);
    }
  };

  const filtrados = anuncios.filter((a) => {
    const matchTipo = filtroTipo === 'TODOS' || a.id_tipo?._id === filtroTipo;
    const term = busqueda.trim().toLowerCase();
    const matchText =
      !term
      || a.nombre.toLowerCase().includes(term)
      || (a.descripcion || '').toLowerCase().includes(term)
      || (a.lugar_evento || '').toLowerCase().includes(term);
    return matchTipo && matchText;
  });

  return (
    <Box>
      <PageHeroBanner
        title="Gestión de anuncios"
        subtitle="Crea, edita y administra comunicados, eventos y jornadas del condominio"
      />

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          mb: 3,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Tabs
            value={filtroTipo}
            onChange={(_, val) => setFiltroTipo(val)}
            sx={{ bgcolor: '#FFFFFF', borderRadius: 3, px: 1, border: '1px solid #E2E8F0' }}
          >
            <Tab label="Todos" value="TODOS" />
            {tiposAnuncio.map((tipo) => (
              <Tab key={tipo._id} label={tipo.nombre} value={tipo._id} />
            ))}
          </Tabs>

          <TextField
            placeholder="Buscar anuncio o lugar..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
            }}
            sx={{ minWidth: 220 }}
          />
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setAnuncioEditando(null);
            setModalOpen(true);
          }}
        >
          Nuevo anuncio
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} variant="rounded" height={86} sx={{ borderRadius: 4 }} />
          ))}
        </Box>
      ) : filtrados.length === 0 ? (
        <Card>
          <CardContent sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ mb: 1 }}>
              No se encontraron anuncios
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Crea un nuevo anuncio para publicarlo en el condominio.
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setAnuncioEditando(null);
                setModalOpen(true);
              }}
            >
              Crear anuncio
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card sx={{ borderRadius: 4, overflow: 'hidden' }}>
          <TableContainer component={Paper} elevation={0}>
            <Table size="medium" aria-label="Tabla de anuncios">
              <TableHead>
                <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                  <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Anuncio</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Tipo</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Estatus</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Evento / Lugar</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Vigencia</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Responsable</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: '#334155' }}>
                    Acciones
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtrados.map((anuncio) => {
                  const estNombre = anuncio.estatus_evento?.nombre || '—';
                  const estStyle = ESTATUS_STYLES[estNombre] || {
                    bgcolor: '#F1F5F9',
                    color: '#334155',
                  };
                  return (
                    <TableRow
                      key={anuncio._id}
                      hover
                      sx={{ '&:last-child td': { borderBottom: 0 } }}
                    >
                      <TableCell sx={{ maxWidth: 280 }}>
                        <Typography variant="body2" fontWeight={700} color="text.primary">
                          {anuncio.nombre}
                        </Typography>
                        {anuncio.descripcion && (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            {anuncio.descripcion}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={anuncio.id_tipo?.nombre || '—'}
                          size="small"
                          color="primary"
                          variant="outlined"
                          sx={{ fontWeight: 700 }}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={estNombre}
                          size="small"
                          sx={{ ...estStyle, fontWeight: 700 }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {anuncio.lugar_evento || '—'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatFecha(anuncio.fecha_evento)}
                          {anuncio.horario_evento ? ` · ${anuncio.horario_evento}` : ''}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {formatFecha(anuncio.fecha_inicio_anuncio)} –{' '}
                          {formatFecha(anuncio.fecha_fin_anuncio)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {anuncio.id_usuario
                            ? `${anuncio.id_usuario.nombres} ${anuncio.id_usuario.apellidos}`
                            : '—'}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<EditOutlinedIcon />}
                            onClick={() => {
                              setAnuncioEditando(anuncio);
                              setModalOpen(true);
                            }}
                          >
                            Editar
                          </Button>
                          <IconButton
                            color="error"
                            title="Eliminar anuncio"
                            onClick={() => setConfirmDelete(anuncio)}
                          >
                            <DeleteOutlineIcon />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      <AnuncioModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        anuncio={anuncioEditando}
        tiposAnuncio={tiposAnuncio}
        estatusEventos={estatusEventos}
        onSuccess={handleSuccess}
      />

      <Dialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle fontWeight={700}>¿Eliminar anuncio?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            ¿Deseas eliminar el anuncio <strong>{confirmDelete?.nombre}</strong>? Esta acción no
            se puede deshacer.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setConfirmDelete(null)} color="inherit">
            Cancelar
          </Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((p) => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={toast.severity} variant="filled" sx={{ borderRadius: 3 }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
