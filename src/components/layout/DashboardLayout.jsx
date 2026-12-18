'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Box } from '@mui/material';
import Sidebar, { DRAWER_WIDTH, PERMANENT_NAV_QUERY } from './Sidebar';
import Topbar from './Topbar';
import { RecibosProvider } from '@/context/RecibosContext';
import { CuentasProvider } from '@/context/CuentasContext';

export default function DashboardLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isHome = usePathname() === '/dashboard';

  return (
    <RecibosProvider>
    <CuentasProvider>
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Sidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />

      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          [PERMANENT_NAV_QUERY]: { width: `calc(100% - ${DRAWER_WIDTH}px)` },
          minWidth: 0,
          bgcolor: isHome ? '#FFFFFF' : '#F4F7FB',
          background: isHome
            ? '#FFFFFF'
            : `
                radial-gradient(circle at 88% 8%, rgba(56, 151, 200, 0.16) 0%, transparent 42%),
                radial-gradient(circle at 12% 85%, rgba(10, 117, 173, 0.11) 0%, transparent 45%),
                radial-gradient(circle at 50% 45%, rgba(224, 242, 254, 0.45) 0%, transparent 65%),
                linear-gradient(165deg, #F8FBFF 0%, #EEF5FC 55%, #E6F0FA 100%)
              `,
          position: 'relative',
        }}
      >
        <Topbar onMenuClick={() => setMobileOpen((prev) => !prev)} />

        <Box
          component="main"
          sx={{
            position: 'relative',
            zIndex: 1,
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            minWidth: 0,
            ...(isHome
              ? { p: 0, maxWidth: 'none' }
              : {
                  px: { xs: 2, sm: 3, md: 4.5 },
                  py: { xs: 2.5, md: 3.5 },
                  maxWidth: 1320,
                  mx: 'auto',
                }),
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
    </CuentasProvider>
    </RecibosProvider>
  );
}
