'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Skeleton,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CurrencyExchangeOutlinedIcon from '@mui/icons-material/CurrencyExchangeOutlined';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import PageHeroBanner from '@/components/layout/PageHeroBanner';
import TasaCambioModal from '@/components/recibos/TasaCambioModal';
import ConfReciboModal from '@/components/recibos/ConfReciboModal';
import ConceptoReciboModal from '@/components/recibos/ConceptoReciboModal';
import { formatDolar } from '@/lib/recibosDemo';

function formatFecha(value) {
  if (!value) return '—';
  const iso = new Date(value).toISOString().slice(0, 10);
  return iso.split('-').reverse().join('/');
}

const ESTATUS_CONF_STYLES = {
  PENDIENTE: { bgcolor: '#F5EBE0', color: '#9A6700' },
  VIGENTE: { bgcolor: '#E6F4EA', color: '#1E7E34' },
  CERRADO: { bgcolor: '#F1F5F9', color: '#475569' },
  ANULADO: { bgcolor: '#FDECEA', color: '#C62828' },
};

const TIPO_CONCEPTO_STYLES = {
  POR_DEFECTO: { bgcolor: '#E0F2FE', color: '#0369A1' },
  EXTRAORDINARIO: { bgcolor: '#F5EBE0', color: '#9A6700' },
  CUOTA_ESPECIAL: { bgcolor: '#EDE9FE', color: '#5B21B6' },
  FONDOS: { bgcolor: '#E6F4EA', color: '#1E7E34' },
};

export default function ConfiguracionRecibosPage() {
  const [configs, setConfigs] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [tasaActual, setTasaActual] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tasaModalOpen, setTasaModalOpen] = useState(false);
  const [confModalOpen, setConfModalOpen] = useState(false);
  const [confEditando, setConfEditando] = useState(null);
  const [conceptoModalOpen, setConceptoModalOpen] = useState(false);
  const [conceptoEditando, setConceptoEditando] = useState(null);
  const [confirmDeleteConcepto, setConfirmDeleteConcepto] = useState(null);
  const [emitiendo, setEmitiendo] = useState(false);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/recibos-config', { cache: 'no-store' });
      const data = await res.json();
      if (data.ok) {
        const lista = data.configuraciones || [];
        setConfigs(lista);
        setCategorias(data.categoriasActivas || []);
        setTasaActual(data.tasaActual || null);
        setSelectedId((prev) => {
          if (prev && lista.some((c) => c._id === prev)) return prev;
          const vigente = lista.find((c) => c.estatus === 'VIGENTE');
          return vigente?._id || lista[0]?._id || null;
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const confSeleccionada = configs.find((c) => c._id === selectedId) || null;
  const esCerrada = confSeleccionada?.estatus === 'CERRADO' || confSeleccionada?.estatus === 'ANULADO';
  const valorTasa = Number(tasaActual?.valor_tasa || 0);

  const handleChangeEstatusConf = async (conf, nuevoEstatus) => {
    try {
      const res = await fetch(`/api/recibos-config/${conf._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estatus: nuevoEstatus }),
      });
      const data = await res.json();
      if (data.ok) {
        setToast({
          open: true,
          message: `Configuración actualizada a ${nuevoEstatus}.`,
          severity: 'success',
        });
        fetchData();
      } else {
        setToast({ open: true, message: data.message || 'Error al actualizar.', severity: 'error' });
      }
    } catch {
      setToast({ open: true, message: 'Error de conexión.', severity: 'error' });
    }
  };

  const handleEmitirRecibos = async () => {
    if (!confSeleccionada) return;
    setEmitiendo(true);
    try {
      const res = await fetch(`/api/recibos-config/${confSeleccionada._id}/emitir`, {
        method: 'POST',
      });
      const data = await res.json();
      if (data.ok) {
        setToast({ open: true, message: data.message, severity: 'success' });
      } else {
        setToast({
          open: true,
          message: data.message || 'No se pudieron emitir los recibos.',
          severity: 'error',
        });
      }
    } catch {
      setToast({ open: true, message: 'Error de conexión.', severity: 'error' });
    } finally {
      setEmitiendo(false);
    }
  };

  const handleDeleteConcepto = async () => {
    if (!confirmDeleteConcepto) return;
    try {
      const res = await fetch(`/api/conceptos-recibo/${confirmDeleteConcepto._id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.ok) {
        setToast({ open: true, message: data.message, severity: 'info' });
        fetchData();
      } else {
        setToast({ open: true, message: data.message || 'Error al eliminar.', severity: 'error' });
      }
    } catch {
      setToast({ open: true, message: 'Error de conexión.', severity: 'error' });
    } finally {
      setConfirmDeleteConcepto(null);
    }
  };

  return (
    <Box>
      <PageHeroBanner
        title="Configuración de recibos"
        subtitle="Define períodos de cobro, conceptos del recibo y tasa de cambio del día"
      />

      {/* Tarjeta Tasa de Cambio del Día */}
      <Card sx={{ mb: 3, borderRadius: 4, border: '1px solid #BAE6FD', bgcolor: '#F8FBFF' }}>
        <CardContent
          sx={{
            p: 2.5,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { sm: 'center' },
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 3,
                bgcolor: '#E0F2FE',
                color: '#0369A1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CurrencyExchangeOutlinedIcon />
            </Box>
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748B', letterSpacing: '0.05em' }}>
                TASA DE CAMBIO DEL DÍA
              </Typography>
              <Typography variant="h4" sx={{ fontSize: '1.35rem', fontWeight: 800, color: '#064E78' }}>
                {tasaActual
                  ? `${Number(tasaActual.valor_tasa).toFixed(2)} Bs / USD`
                  : 'Sin tasa registrada'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {tasaActual ? `Fecha: ${formatFecha(tasaActual.fecha)}` : 'Registra la tasa para calcular montos en Bs'}
              </Typography>
            </Box>
          </Box>
          <Button
            variant="contained"
            startIcon={<CurrencyExchangeOutlinedIcon />}
            onClick={() => setTasaModalOpen(true)}
          >
            Actualizar tasa
          </Button>
        </CardContent>
      </Card>

      {/* Sección Maestro: Configuraciones de Recibos */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          mb: 2,
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Períodos configurados ({configs.length})
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setConfEditando(null);
            setConfModalOpen(true);
          }}
        >
          Conf. Nuevo Recibo
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 3 }}>
          {[1, 2].map((n) => (
            <Skeleton key={n} variant="rounded" height={82} sx={{ borderRadius: 1.5 }} />
          ))}
        </Box>
      ) : configs.length === 0 ? (
        <Card sx={{ mb: 3, borderRadius: 1.5 }}>
          <CardContent sx={{ py: 5, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ mb: 1 }}>
              No hay configuraciones de recibos
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Crea la primera configuración de cobro para agregar conceptos y emitir recibos.
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setConfEditando(null);
                setConfModalOpen(true);
              }}
            >
              Conf. Nuevo Recibo
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 1.5,
            width: '100%',
            mb: 3.5,
          }}
        >
          {configs.map((conf) => {
            const isSelected = conf._id === selectedId;
            const st = ESTATUS_CONF_STYLES[conf.estatus] || ESTATUS_CONF_STYLES.PENDIENTE;
            return (
              <Card
                key={conf._id}
                sx={{
                  width: '100%',
                  borderRadius: 1.5,
                  border: '2px solid',
                  borderColor: isSelected ? '#0A75AD' : '#E2E8F0',
                  bgcolor: isSelected ? '#F8FBFF' : '#FFFFFF',
                  boxShadow: isSelected ? '0 10px 24px rgba(10, 117, 173, 0.12)' : undefined,
                }}
              >
                <CardActionArea
                  onClick={() => setSelectedId(conf._id)}
                  sx={{
                    p: 2.25,
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    justifyContent: 'space-between',
                    gap: 2,
                    textAlign: 'left',
                  }}
                >
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', mb: 0.5 }}>
                      <Typography variant="subtitle1" fontWeight={700} color="#064E78">
                        Inicio: {formatFecha(conf.fecha_valida_inicio)}
                      </Typography>
                      <Chip label={conf.estatus} size="small" sx={{ ...st, fontWeight: 700 }} />
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      Monedas: {conf.moneda_base} → {conf.moneda_recibo} · {conf.conceptos?.length || 0} conceptos
                    </Typography>
                  </Box>
                  <Typography sx={{ fontSize: '1.35rem', fontWeight: 800, color: '#064E78' }}>
                    {formatDolar(conf.total_dolar || 0)}
                  </Typography>
                </CardActionArea>
              </Card>
            );
          })}
        </Box>
      )}

      {/* Sección Detalle: Conceptos de la Configuración Seleccionada */}
      {confSeleccionada && (
        <Card sx={{ borderRadius: 1.5 }}>
          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: { xs: 'stretch', md: 'center' },
                flexDirection: { xs: 'column', md: 'row' },
                gap: 2,
                mb: 2.5,
              }}
            >
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Typography variant="h4" sx={{ fontSize: '1.15rem', fontWeight: 700 }}>
                    Conceptos del período ({formatFecha(confSeleccionada.fecha_valida_inicio)})
                  </Typography>
                  <Chip
                    label={confSeleccionada.estatus}
                    size="small"
                    sx={{
                      ...(ESTATUS_CONF_STYLES[confSeleccionada.estatus] || ESTATUS_CONF_STYLES.PENDIENTE),
                      fontWeight: 700,
                    }}
                  />
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
                  Total configurado: <strong>{formatDolar(confSeleccionada.total_dolar || 0)}</strong>
                  {valorTasa > 0 &&
                    ` · Equivalente: ${(Number(confSeleccionada.total_dolar || 0) * valorTasa).toFixed(2)} Bs`}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<EditOutlinedIcon />}
                  onClick={() => {
                    setConfEditando(confSeleccionada);
                    setConfModalOpen(true);
                  }}
                >
                  Editar período
                </Button>

                {confSeleccionada.estatus === 'PENDIENTE' && (
                  <Button
                    size="small"
                    variant="outlined"
                    color="success"
                    startIcon={<CheckCircleOutlineOutlinedIcon />}
                    onClick={() => handleChangeEstatusConf(confSeleccionada, 'VIGENTE')}
                  >
                    Activar (Vigente)
                  </Button>
                )}

                {confSeleccionada.estatus === 'VIGENTE' && (
                  <>
                    <Button
                      size="small"
                      variant="contained"
                      color="success"
                      startIcon={<SendOutlinedIcon />}
                      disabled={emitiendo}
                      onClick={handleEmitirRecibos}
                    >
                      {emitiendo ? 'Emitiendo...' : 'Emitir recibos'}
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="inherit"
                      startIcon={<LockOutlinedIcon />}
                      onClick={() => handleChangeEstatusConf(confSeleccionada, 'CERRADO')}
                    >
                      Cerrar período
                    </Button>
                  </>
                )}

                {!esCerrada && (
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => {
                      setConceptoEditando(null);
                      setConceptoModalOpen(true);
                    }}
                  >
                    Agregar concepto
                  </Button>
                )}
              </Box>
            </Box>

            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 1.5 }}>
              <Table size="medium" aria-label="Tabla de conceptos de recibo">
                <TableHead>
                  <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                    <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Pos.</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Código</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Concepto</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Tipo</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: '#334155' }}>
                      Monto ($)
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: '#334155' }}>
                      Monto (Bs)
                    </TableCell>
                    {!esCerrada && (
                      <TableCell align="right" sx={{ fontWeight: 700, color: '#334155' }}>
                        Acciones
                      </TableCell>
                    )}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {confSeleccionada.conceptos?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={esCerrada ? 6 : 7} align="center" sx={{ py: 4 }}>
                        <Typography variant="body2" color="text.secondary">
                          Este período aún no tiene conceptos registrados.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    confSeleccionada.conceptos.map((conc) => {
                      const tipoStyle =
                        TIPO_CONCEPTO_STYLES[conc.tipo_concepto] || TIPO_CONCEPTO_STYLES.POR_DEFECTO;
                      const montoBs = valorTasa > 0 ? Number(conc.monto_dolar || 0) * valorTasa : 0;
                      return (
                        <TableRow key={conc._id} hover sx={{ '&:last-child td': { borderBottom: 0 } }}>
                          <TableCell>
                            <Typography variant="body2" fontWeight={700}>
                              #{conc.pos_recibo}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight={700} color="#064E78">
                              {conc.cod_concepto}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight={600}>
                              {conc.nombre}
                            </Typography>
                            {conc.descripcion && (
                              <Typography variant="caption" color="text.secondary">
                                {conc.descripcion}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={conc.tipo_concepto}
                              size="small"
                              sx={{ ...tipoStyle, fontWeight: 700 }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" fontWeight={700} color="#064E78">
                              {formatDolar(conc.monto_dolar)}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" color="text.secondary">
                              {valorTasa > 0 ? `${montoBs.toFixed(2)} Bs` : '—'}
                            </Typography>
                          </TableCell>
                          {!esCerrada && (
                            <TableCell align="right">
                              <Box sx={{ display: 'inline-flex', gap: 0.5 }}>
                                <IconButton
                                  size="small"
                                  color="primary"
                                  title="Editar concepto"
                                  onClick={() => {
                                    setConceptoEditando(conc);
                                    setConceptoModalOpen(true);
                                  }}
                                >
                                  <EditOutlinedIcon fontSize="small" />
                                </IconButton>
                                <IconButton
                                  size="small"
                                  color="error"
                                  title="Eliminar concepto"
                                  onClick={() => setConfirmDeleteConcepto(conc)}
                                >
                                  <DeleteOutlineIcon fontSize="small" />
                                </IconButton>
                              </Box>
                            </TableCell>
                          )}
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      <TasaCambioModal
        open={tasaModalOpen}
        onClose={() => setTasaModalOpen(false)}
        tasaActual={tasaActual}
        onSuccess={() => {
          setToast({ open: true, message: 'Tasa de cambio actualizada.', severity: 'success' });
          fetchData();
        }}
      />

      <ConfReciboModal
        open={confModalOpen}
        onClose={() => setConfModalOpen(false)}
        configuracion={confEditando}
        onSuccess={(conf, isEdit, conceptosAgregados = 0) => {
          if (!isEdit && conf?._id) {
            setSelectedId(conf._id);
          }
          setToast({
            open: true,
            message: isEdit
              ? 'Configuración actualizada.'
              : conceptosAgregados > 0
                ? `Configuración creada con ${conceptosAgregados} conceptos POR_DEFECTO.`
                : 'Configuración creada.',
            severity: 'success',
          });
          fetchData();
        }}
      />

      {confSeleccionada && (
        <ConceptoReciboModal
          open={conceptoModalOpen}
          onClose={() => setConceptoModalOpen(false)}
          configId={confSeleccionada._id}
          concepto={conceptoEditando}
          categorias={categorias}
          nextPos={(confSeleccionada.conceptos?.length || 0) + 1}
          onSuccess={(_conc, isEdit) => {
            setToast({
              open: true,
              message: isEdit ? 'Concepto actualizado.' : 'Concepto agregado.',
              severity: 'success',
            });
            fetchData();
          }}
        />
      )}

      <Dialog
        open={Boolean(confirmDeleteConcepto)}
        onClose={() => setConfirmDeleteConcepto(null)}
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle fontWeight={700}>¿Eliminar concepto?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            ¿Deseas eliminar el concepto <strong>{confirmDeleteConcepto?.nombre}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setConfirmDeleteConcepto(null)} color="inherit">
            Cancelar
          </Button>
          <Button onClick={handleDeleteConcepto} color="error" variant="contained">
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
