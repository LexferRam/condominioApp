'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Checkbox,
  Chip,
  InputAdornment,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import HourglassTopOutlinedIcon from '@mui/icons-material/HourglassTopOutlined';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import TaskAltOutlinedIcon from '@mui/icons-material/TaskAltOutlined';
import NotificationsActiveOutlinedIcon from '@mui/icons-material/NotificationsActiveOutlined';
import PageHeroBanner from '@/components/layout/PageHeroBanner';
import ReciboEstado from '@/components/recibos/ReciboEstado';
import { useRecibos } from '@/context/RecibosContext';
import { formatDolar } from '@/lib/recibosDemo';

const CAJAS = [
  {
    key: 'PENDIENTE',
    titulo: 'Pendientes por cobro',
    descripcion: 'Recibos emitidos sin aviso ni registro de pago',
    icon: ReceiptLongOutlinedIcon,
    accent: '#B45309',
    badgeBg: '#F5EBE0',
    badgeColor: '#9A6700',
    activeBorder: '#D97706',
    activeBg: 'linear-gradient(135deg, #FFFBF5 0%, #FEF3C7 100%)',
  },
  {
    key: 'PAGO_AVISADO',
    titulo: 'Pendientes por conciliar',
    descripcion: 'Pagos reportados por propietarios pendientes de validación',
    icon: HourglassTopOutlinedIcon,
    accent: '#0369A1',
    badgeBg: '#E0F2FE',
    badgeColor: '#0369A1',
    activeBorder: '#0284C7',
    activeBg: 'linear-gradient(135deg, #F5FAFF 0%, #E0F2FE 100%)',
  },
  {
    key: 'PAGADO',
    titulo: 'Recibos conciliados',
    descripcion: 'Pagos verificados y registrados en el condominio',
    icon: CheckCircleOutlineOutlinedIcon,
    accent: '#15803D',
    badgeBg: '#E6F4EA',
    badgeColor: '#1E7E34',
    activeBorder: '#16A34A',
    activeBg: 'linear-gradient(135deg, #F4FBF6 0%, #DCFCE7 100%)',
  },
];

export default function ControlRecibosPage() {
  const { recibos, registrarCobro, abrirAvisoPago } = useRecibos();
  const [cajaSeleccionada, setCajaSeleccionada] = useState('PENDIENTE');
  const [busqueda, setBusqueda] = useState('');
  const [seleccionados, setSeleccionados] = useState([]);
  const [toast, setToast] = useState({ open: false, message: '' });

  const grupos = useMemo(() => {
    const porEstado = {
      PENDIENTE: [],
      PAGO_AVISADO: [],
      PAGADO: [],
    };
    for (const r of recibos) {
      if (porEstado[r.estatus]) {
        porEstado[r.estatus].push(r);
      } else {
        porEstado.PENDIENTE.push(r);
      }
    }
    return porEstado;
  }, [recibos]);

  const totalGeneral = useMemo(
    () => recibos.reduce((sum, r) => sum + Number(r.monto || 0), 0),
    [recibos]
  );

  const cajaActual = CAJAS.find((c) => c.key === cajaSeleccionada) || CAJAS[0];
  const listaActiva = grupos[cajaSeleccionada] || [];

  const filtrados = useMemo(() => {
    const term = busqueda.trim().toLowerCase();
    if (!term) return listaActiva;
    return listaActiva.filter(
      (r) =>
        r.titulo.toLowerCase().includes(term) ||
        r.mes.toLowerCase().includes(term) ||
        r.apartamento.toLowerCase().includes(term) ||
        r.id.toLowerCase().includes(term)
    );
  }, [listaActiva, busqueda]);

  const totalFiltrado = useMemo(
    () => filtrados.reduce((sum, r) => sum + Number(r.monto || 0), 0),
    [filtrados]
  );

  const puedeConciliar = cajaSeleccionada !== 'PAGADO';
  const idsVisibles = filtrados.map((r) => r.id);
  const seleccionadosVisibles = seleccionados.filter((id) => idsVisibles.includes(id));
  const todosMarcados =
    filtrados.length > 0 && seleccionadosVisibles.length === filtrados.length;

  const handleSelectCaja = (key) => {
    setCajaSeleccionada(key);
    setSeleccionados([]);
  };

  const toggleSeleccion = (id) => {
    setSeleccionados((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleTodos = () => {
    setSeleccionados(todosMarcados ? [] : idsVisibles);
  };

  const handleConciliar = (ids) => {
    const listaIds = Array.isArray(ids) ? ids : [ids];
    if (listaIds.length === 0) return;
    registrarCobro(listaIds);
    setSeleccionados((prev) => prev.filter((id) => !listaIds.includes(id)));
    setToast({
      open: true,
      message:
        listaIds.length === 1
          ? 'Recibo conciliado correctamente.'
          : `${listaIds.length} recibos conciliados correctamente.`,
    });
  };

  return (
    <Box>
      <PageHeroBanner
        title="Control de recibos"
        subtitle="Monitorea los recibos pendientes por cobro, por conciliar y conciliados en tiempo real"
      />

      {/* Cajas KPI tipo Dashboard */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
          gap: 2.5,
          mb: 3.5,
        }}
      >
        {CAJAS.map((caja) => {
          const items = grupos[caja.key] || [];
          const montoTotal = items.reduce((sum, r) => sum + Number(r.monto || 0), 0);
          const porcentaje =
            totalGeneral > 0 ? Math.round((montoTotal / totalGeneral) * 100) : 0;
          const isSelected = cajaSeleccionada === caja.key;
          const Icon = caja.icon;

          return (
            <Card
              key={caja.key}
              sx={{
                borderRadius: 4,
                border: '2px solid',
                borderColor: isSelected ? caja.activeBorder : '#E2E8F0',
                background: isSelected ? caja.activeBg : '#FFFFFF',
                boxShadow: isSelected
                  ? '0 12px 28px rgba(6, 78, 120, 0.14)'
                  : '0 2px 10px rgba(15, 41, 66, 0.05)',
                transition: 'all 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  borderColor: caja.activeBorder,
                  boxShadow: '0 10px 24px rgba(6, 78, 120, 0.12)',
                },
              }}
            >
              <CardActionArea
                onClick={() => handleSelectCaja(caja.key)}
                sx={{ height: '100%', p: 2.5, display: 'block', textAlign: 'left' }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 1.5,
                    mb: 2,
                  }}
                >
                  <Box
                    sx={{
                      width: 46,
                      height: 46,
                      borderRadius: 3,
                      bgcolor: caja.badgeBg,
                      color: caja.accent,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon />
                  </Box>
                  <Chip
                    label={isSelected ? 'Viendo detalle' : `${porcentaje}% del total`}
                    size="small"
                    sx={{
                      bgcolor: isSelected ? caja.activeBorder : caja.badgeBg,
                      color: isSelected ? '#FFFFFF' : caja.badgeColor,
                      fontWeight: 700,
                    }}
                  />
                </Box>

                <Typography
                  variant="overline"
                  sx={{
                    display: 'block',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    color: '#475569',
                    lineHeight: 1.3,
                  }}
                >
                  {caja.titulo}
                </Typography>

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: 1,
                    mt: 0.75,
                    mb: 1,
                  }}
                >
                  <Typography sx={{ fontSize: '1.7rem', fontWeight: 800, color: '#064E78' }}>
                    {formatDolar(montoTotal)}
                  </Typography>
                  <Typography variant="body2" fontWeight={700} sx={{ color: caja.accent }}>
                    {items.length} {items.length === 1 ? 'recibo' : 'recibos'}
                  </Typography>
                </Box>

                <Typography variant="caption" color="text.secondary" display="block">
                  {caja.descripcion}
                </Typography>
              </CardActionArea>
            </Card>
          );
        })}
      </Box>

      {/* Detalle en formato de tabla de la caja seleccionada */}
      <Card sx={{ borderRadius: 4, overflow: 'hidden' }}>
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
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, flexWrap: 'wrap' }}>
                <Typography variant="h4" sx={{ fontSize: '1.15rem', fontWeight: 700 }}>
                  {cajaActual.titulo}
                </Typography>
                <Chip
                  label={`${filtrados.length} ${filtrados.length === 1 ? 'registro' : 'registros'}`}
                  size="small"
                  sx={{
                    bgcolor: cajaActual.badgeBg,
                    color: cajaActual.badgeColor,
                    fontWeight: 700,
                  }}
                />
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
                {cajaActual.descripcion}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <TextField
                size="small"
                placeholder="Buscar recibo, mes o apto..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: { xs: '100%', sm: 240 } }}
              />

              {puedeConciliar && seleccionadosVisibles.length > 0 && (
                <Button
                  variant="contained"
                  color="success"
                  startIcon={<TaskAltOutlinedIcon />}
                  onClick={() => handleConciliar(seleccionadosVisibles)}
                >
                  Conciliar ({seleccionadosVisibles.length})
                </Button>
              )}
            </Box>
          </Box>

          <TableContainer
            component={Paper}
            variant="outlined"
            sx={{ borderRadius: 3, borderColor: '#E2E8F0' }}
          >
            <Table size="medium" aria-label={`Tabla de ${cajaActual.titulo}`}>
              <TableHead>
                <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                  {puedeConciliar && (
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={todosMarcados}
                        indeterminate={seleccionadosVisibles.length > 0 && !todosMarcados}
                        onChange={toggleTodos}
                        inputProps={{ 'aria-label': 'Seleccionar todos los recibos' }}
                      />
                    </TableCell>
                  )}
                  <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Recibo</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Apartamento</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Período</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Emisión</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Fecha pago</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: '#334155' }}>
                    Monto
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Estatus</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: '#334155' }}>
                    Acciones
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtrados.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={puedeConciliar ? 9 : 8}
                      align="center"
                      sx={{ py: 5, color: 'text.secondary' }}
                    >
                      <Typography variant="body1" fontWeight={600} color="text.primary" sx={{ mb: 0.5 }}>
                        No hay recibos en esta categoría
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {busqueda.trim()
                          ? 'Prueba ajustando el texto de búsqueda.'
                          : 'Selecciona otra caja arriba para revisar los demás estados.'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filtrados.map((recibo) => {
                    const checked = seleccionados.includes(recibo.id);
                    return (
                      <TableRow
                        key={recibo.id}
                        hover
                        selected={checked}
                        sx={{ '&:last-child td': { borderBottom: 0 } }}
                      >
                        {puedeConciliar && (
                          <TableCell padding="checkbox">
                            <Checkbox
                              checked={checked}
                              onChange={() => toggleSeleccion(recibo.id)}
                              inputProps={{ 'aria-label': `Seleccionar ${recibo.titulo}` }}
                            />
                          </TableCell>
                        )}
                        <TableCell>
                          <Typography variant="body2" fontWeight={700} color="text.primary">
                            {recibo.titulo}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            #{recibo.id}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{recibo.apartamento}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{recibo.mes}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{recibo.fechaEmision}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{recibo.fechaPago || '—'}</Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" fontWeight={700} color="#064E78">
                            {formatDolar(recibo.monto)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <ReciboEstado estatus={recibo.estatus} />
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                            {recibo.estatus === 'PENDIENTE' && (
                              <Button
                                size="small"
                                variant="outlined"
                                startIcon={<NotificationsActiveOutlinedIcon />}
                                onClick={() => abrirAvisoPago(recibo.id)}
                              >
                                Avisar pago
                              </Button>
                            )}
                            {puedeConciliar && (
                              <Button
                                size="small"
                                variant="contained"
                                color="success"
                                startIcon={<TaskAltOutlinedIcon />}
                                onClick={() => handleConciliar(recibo.id)}
                              >
                                Conciliar
                              </Button>
                            )}
                            <Button
                              component={Link}
                              href={`/dashboard/recibos/${recibo.id}`}
                              size="small"
                              variant="outlined"
                              startIcon={<VisibilityOutlinedIcon />}
                            >
                              Ver
                            </Button>
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {filtrados.length > 0 && (
            <Box
              sx={{
                mt: 2,
                pt: 1.5,
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Total mostrado ({filtrados.length} {filtrados.length === 1 ? 'recibo' : 'recibos'}):
              </Typography>
              <Typography variant="h4" sx={{ fontSize: '1.1rem', fontWeight: 800, color: '#064E78' }}>
                {formatDolar(totalFiltrado)}
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      <Snackbar
        open={toast.open}
        autoHideDuration={3500}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity="success" variant="filled" sx={{ borderRadius: 3 }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
