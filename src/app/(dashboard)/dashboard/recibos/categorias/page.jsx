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
import CategoriaConceptoModal from '@/components/recibos/CategoriaConceptoModal';

export default function CategoriasConceptosPage() {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accesoDenegado, setAccesoDenegado] = useState(false);
  const [filtroEstatus, setFiltroEstatus] = useState('TODOS');
  const [busqueda, setBusqueda] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [categoriaEditando, setCategoriaEditando] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const fetchCategorias = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/categorias-conceptos', { cache: 'no-store' });
      if (res.status === 403) {
        setAccesoDenegado(true);
        setLoading(false);
        return;
      }
      const data = await res.json();
      if (data.ok) {
        setCategorias(data.categorias || []);
        setAccesoDenegado(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategorias();
  }, [fetchCategorias]);

  const handleSuccess = (_cat, isEdit) => {
    setToast({
      open: true,
      message: isEdit
        ? 'Categoría actualizada correctamente.'
        : 'Categoría creada exitosamente.',
      severity: 'success',
    });
    fetchCategorias();
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      const res = await fetch(`/api/categorias-conceptos/${confirmDelete._id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.ok) {
        setToast({ open: true, message: data.message, severity: 'info' });
        fetchCategorias();
      } else {
        setToast({
          open: true,
          message: data.message || 'No se pudo eliminar la categoría.',
          severity: 'error',
        });
      }
    } catch {
      setToast({ open: true, message: 'Error de conexión.', severity: 'error' });
    } finally {
      setConfirmDelete(null);
    }
  };

  const filtradas = categorias.filter((c) => {
    const matchEstatus = filtroEstatus === 'TODOS' || c.estatus === filtroEstatus;
    const term = busqueda.trim().toLowerCase();
    const matchText =
      !term
      || c.codigoCategoria.toLowerCase().includes(term)
      || c.nombre.toLowerCase().includes(term)
      || (c.descripcion || '').toLowerCase().includes(term);
    return matchEstatus && matchText;
  });

  return (
    <Box>
      <PageHeroBanner
        title="Categorías de conceptos"
        subtitle="Administra las categorías disponibles para los conceptos de recibos de cobro"
      />

      {accesoDenegado ? (
        <Alert severity="error" sx={{ borderRadius: 3 }}>
          Solo el perfil Administrador de Condominio tiene acceso a esta sección.
        </Alert>
      ) : (
        <>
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
                value={filtroEstatus}
                onChange={(_, val) => setFiltroEstatus(val)}
                sx={{ bgcolor: '#FFFFFF', borderRadius: 3, px: 1, border: '1px solid #E2E8F0' }}
              >
                <Tab label="Todos" value="TODOS" />
                <Tab label="Activos" value="ACTIVO" />
                <Tab label="Inactivos" value="INACTIVO" />
              </Tabs>

              <TextField
                placeholder="Buscar código o nombre..."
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
                setCategoriaEditando(null);
                setModalOpen(true);
              }}
            >
              Nueva categoría
            </Button>
          </Box>

          {loading ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} variant="rounded" height={78} sx={{ borderRadius: 4 }} />
              ))}
            </Box>
          ) : filtradas.length === 0 ? (
            <Card>
              <CardContent sx={{ py: 6, textAlign: 'center' }}>
                <Typography variant="h4" sx={{ mb: 1 }}>
                  No se encontraron categorías
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Crea una categoría para clasificar los conceptos de tus recibos.
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setCategoriaEditando(null);
                    setModalOpen(true);
                  }}
                >
                  Crear categoría
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card sx={{ borderRadius: 4, overflow: 'hidden' }}>
              <TableContainer component={Paper} elevation={0}>
                <Table size="medium" aria-label="Tabla de categorías de conceptos">
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                      <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Código</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Nombre</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Descripción</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Estatus</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: '#334155' }}>
                        Acciones
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filtradas.map((cat) => (
                      <TableRow
                        key={cat._id}
                        hover
                        sx={{ '&:last-child td': { borderBottom: 0 } }}
                      >
                        <TableCell>
                          <Typography variant="body2" fontWeight={700} color="#064E78">
                            {cat.codigoCategoria}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>
                            {cat.nombre}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {cat.descripcion || '—'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={cat.estatus}
                            size="small"
                            sx={{
                              bgcolor: cat.estatus === 'ACTIVO' ? '#E6F4EA' : '#FDECEA',
                              color: cat.estatus === 'ACTIVO' ? '#1E7E34' : '#C62828',
                              fontWeight: 700,
                            }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<EditOutlinedIcon />}
                              onClick={() => {
                                setCategoriaEditando(cat);
                                setModalOpen(true);
                              }}
                            >
                              Editar
                            </Button>
                            <IconButton
                              color="error"
                              title="Eliminar / Desactivar"
                              onClick={() => setConfirmDelete(cat)}
                            >
                              <DeleteOutlineIcon />
                            </IconButton>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          )}
        </>
      )}

      <CategoriaConceptoModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        categoria={categoriaEditando}
        onSuccess={handleSuccess}
      />

      <Dialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle fontWeight={700}>¿Eliminar categoría?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            ¿Deseas eliminar <strong>{confirmDelete?.nombre}</strong>? Si está vinculada a algún
            concepto, pasará a estado <strong>INACTIVO</strong>.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setConfirmDelete(null)} color="inherit">
            Cancelar
          </Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Confirmar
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
