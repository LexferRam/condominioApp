'use client';

import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0A75AD',
      light: '#3897C8',
      dark: '#064E78',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#0F2942',
      light: '#294B6C',
      dark: '#071726',
      contrastText: '#FFFFFF',
    },
    success: {
      main: '#1E7E34',
      light: '#E6F4EA',
      contrastText: '#1E7E34',
    },
    warning: {
      main: '#9A6700',
      light: '#F5EBE0',
      contrastText: '#9A6700',
    },
    error: {
      main: '#C62828',
      light: '#FDECEA',
    },
    background: {
      default: '#F4F7FB',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#0F2942',
      secondary: '#64748B',
    },
    divider: '#E2E8F0',
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", "Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 700, fontSize: '2.25rem', letterSpacing: '-0.025em', color: '#0F2942' },
    h2: { fontWeight: 700, fontSize: '1.75rem', letterSpacing: '-0.02em', color: '#0F2942' },
    h3: { fontWeight: 600, fontSize: '1.35rem', letterSpacing: '-0.01em', color: '#0F2942' },
    h4: { fontWeight: 600, fontSize: '1.1rem', color: '#0F2942' },
    subtitle1: { fontWeight: 500, color: '#64748B' },
    button: { textTransform: 'none', fontWeight: 600, letterSpacing: '0.01em' },
  },
  shape: {
    borderRadius: 14,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          paddingInline: 22,
          paddingBlock: 9,
          boxShadow: 'none',
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-1px)',
            boxShadow: '0 6px 16px rgba(10, 117, 173, 0.22)',
          },
        },
        outlined: {
          borderRadius: 12,
          borderWidth: '1.5px',
          '&:hover': {
            borderWidth: '1.5px',
            boxShadow: '0 4px 12px rgba(15, 41, 66, 0.08)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
        rounded: { borderRadius: 18 },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 18,
          border: '1px solid rgba(226, 232, 240, 0.9)',
          boxShadow: '0 4px 20px rgba(15, 41, 66, 0.04)',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
          '&:hover': {
            boxShadow: '0 10px 28px rgba(15, 41, 66, 0.07)',
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 22,
          boxShadow: '0 24px 48px rgba(15, 41, 66, 0.16)',
        },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: {
          backdropFilter: 'blur(4px)',
          backgroundColor: 'rgba(15, 41, 66, 0.35)',
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 42, padding: 4 },
        indicator: {
          height: '100%',
          borderRadius: 10,
          backgroundColor: '#E0F2FE',
          zIndex: 0,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 36,
          zIndex: 1,
          borderRadius: 10,
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.88rem',
          color: '#64748B',
          '&.Mui-selected': { color: '#064E78' },
        },
      },
    },
    MuiTextField: {
      defaultProps: { variant: 'outlined', size: 'small' },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: '#FFFFFF',
          transition: 'box-shadow 0.15s ease',
          '&.Mui-focused': {
            boxShadow: '0 0 0 3px rgba(10, 117, 173, 0.12)',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, borderRadius: 999 },
      },
    },
  },
});

export default theme;
