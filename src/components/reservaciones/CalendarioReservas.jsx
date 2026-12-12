'use client';

import { Box, Typography, IconButton, Paper } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import dayjs from 'dayjs';
import 'dayjs/locale/es';

dayjs.locale('es');

const DIAS_SEMANA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export default function CalendarioReservas({
  currentMonth,
  onMonthChange,
  selectedDate,
  onSelectDate,
  bookedDates = [],
}) {
  const startOfMonth = dayjs(`${currentMonth}-01`);
  const daysInMonth = startOfMonth.daysInMonth();
  // En dayjs .day() devuelve 0=Dom..6=Sáb. Convertimos a Lunes=0..Domingo=6
  const startOffset = (startOfMonth.day() + 6) % 7;

  const cells = [];
  for (let i = 0; i < startOffset; i += 1) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push(d);
  }

  const monthLabel = startOfMonth.format('MMMM YYYY');
  const capitalizedMonth = monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1);

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        borderRadius: 4,
        bgcolor: '#F1F6FA',
        border: '1px solid #E2E8F0',
      }}
    >
      {/* Cabecera del mes */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
        <IconButton
          size="small"
          onClick={() => onMonthChange(startOfMonth.subtract(1, 'month').format('YYYY-MM'))}
          sx={{ color: 'primary.main' }}
        >
          <ChevronLeftIcon />
        </IconButton>

        <Typography variant="subtitle1" fontWeight={700} color="text.primary">
          {capitalizedMonth}
        </Typography>

        <IconButton
          size="small"
          onClick={() => onMonthChange(startOfMonth.add(1, 'month').format('YYYY-MM'))}
          sx={{ color: 'primary.main' }}
        >
          <ChevronRightIcon />
        </IconButton>
      </Box>

      {/* Días de la semana */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: 0.8,
          textAlign: 'center',
          mb: 1,
        }}
      >
        {DIAS_SEMANA.map((dia) => (
          <Typography key={dia} variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
            {dia}
          </Typography>
        ))}
      </Box>

      {/* Grilla de días */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: 0.8,
          textAlign: 'center',
        }}
      >
        {cells.map((day, idx) => {
          if (!day) return <Box key={`empty-${idx}`} />;

          const dateStr = `${currentMonth}-${String(day).padStart(2, '0')}`;
          const isSelected = selectedDate === dateStr;
          const hasBookings = bookedDates.includes(dateStr);

          return (
            <Box
              key={dateStr}
              onClick={() => onSelectDate(dateStr)}
              sx={{
                height: 36,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 2,
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: isSelected || hasBookings ? 700 : 500,
                bgcolor: isSelected ? 'primary.main' : hasBookings ? '#F5EBE0' : 'transparent',
                color: isSelected ? '#FFFFFF' : hasBookings ? '#9A6700' : 'text.primary',
                transition: 'all 0.15s ease',
                '&:hover': {
                  bgcolor: isSelected ? 'primary.dark' : 'rgba(10, 117, 173, 0.12)',
                },
              }}
            >
              {day}
            </Box>
          );
        })}
      </Box>

      {/* Leyenda */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2.5, pt: 2, borderTop: '1px solid #E2E8F0' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7 }}>
          <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: 'primary.main' }} />
          <Typography variant="caption" color="text.secondary">
            Seleccionado
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7 }}>
          <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#D4A373' }} />
          <Typography variant="caption" color="text.secondary">
            Con reservas
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
}
