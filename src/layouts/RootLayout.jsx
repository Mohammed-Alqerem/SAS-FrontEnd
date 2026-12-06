/**
 * @file RootLayout.jsx
 * Persistent shell rendered around every public route.
 * Navbar sits at the top, Footer at the bottom, and the current
 * page is injected via React Router's <Outlet />.
 */

import { Outlet } from 'react-router-dom';
import { Box }    from '@mui/material';

import Navbar from '@/components/Navbar/Navbar';
import Footer from '@/components/Footer/Footer';

function RootLayout() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />

      {/* flex-grow pushes Footer to the bottom on short pages */}
      <Box component="main" sx={{ flex: 1 }}>
        <Outlet />
      </Box>

      <Footer />
    </Box>
  );
}

export default RootLayout;
