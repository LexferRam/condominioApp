'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Box } from '@mui/material';
import Sidebar, { DRAWER_WIDTH, PERMANENT_NAV_QUERY } from './Sidebar';
import Topbar from './Topbar';

export default function DashboardLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isHome = usePathname() === '/dashboard';

  return (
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
          bgcolor: isHome ? '#FFFFFF' : 'background.default',
        }}
      >
        <Topbar onMenuClick={() => setMobileOpen((prev) => !prev)} />

        <Box
          component="main"
          sx={{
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
  );
}
