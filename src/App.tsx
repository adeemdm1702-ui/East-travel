import React from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { AppProvider, useApp } from './contexts/AppContext';
import { PublicPortal } from './pages/PublicPortal';
import { AdminLogin } from './pages/AdminLogin';
import { AdminDashboard } from './pages/AdminDashboard';
import { ToastContainer } from './components/common/Toast';
import { BrandPreloader } from './components/common/MotionPrimitives';

const AppRouter: React.FC = () => {
  const { view } = useApp();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={view}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.24 }}
      >
        {view === 'login' ? (
          <AdminLogin />
        ) : view === 'admin' ? (
          <AdminDashboard />
        ) : (
          <PublicPortal />
        )}
      </motion.div>
    </AnimatePresence>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrandPreloader />
        <AppRouter />
        <ToastContainer />
      </AppProvider>
    </MotionConfig>
  );
}
