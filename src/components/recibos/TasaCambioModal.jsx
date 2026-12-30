'use client';

import { useState, useEffect } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Typography,
} from '@mui/material';
import CurrencyExchangeOutlinedIcon from '@mui/icons-material/CurrencyExchangeOutlined';
import CloseIcon from '@mui/icons-material/Close';

export default function TasaCambioModal({ open, onClose, tasaActual = null, onSuccess }) {
  const [fecha, setFecha] = useState('');
  const [valorTasa, setValorTasa] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setFecha(new Date().toISOString().slice(0, 10));
    setValorTasa(tasaActual?.valor_tasa ? String(tasaActual.valor_tasa) : '');
  }, [open, tasaActual]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/tasas-cambio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fecha, valor_tasa: Number(valorTasa) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'No se pudo guardar la tasa de cambio.');
        setLoading(false);
        return;
      }
      setLoading(false);
      onSuccess?.(data.tasa);
      onClose();
    } catch {
      setError('Error de conexión con el servidor.');
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" PaperProps={{ sx: { borderRadius: 4 } }}>
      <DialogTitle sx={{ pb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
          <CurrencyExchangeOutlinedIcon color="primary" />
          <Typography variant="h6" fontWeight={700} component="span">
            Tasa de cambio del día
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small" aria-label="Cerrar">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Fecha"
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            InputLabelProps={{ shrink: true }}
            required
          />
          <TextField
            label="Valor de tasa (Bs / USD)"
            type="number"
            value={valorTasa}
            onChange={(e) => setValorTasa(e.target.value)}
            inputProps={{ min: 0.01, step: '0.01' }}
            required
            placeholder="Ej. 52.45"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} color="inherit" variant="outlined">
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={20} color="inherit" /> : 'Guardar tasa'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
