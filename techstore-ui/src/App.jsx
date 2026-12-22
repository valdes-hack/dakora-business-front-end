import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import AppRouter from './routes/AppRouter';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import BottomNav from './components/layout/BottomNav';
import CartDrawer from './components/cart/CartDrawer';
import TopProgressBar from './components/common/TopProgressBar';
import { ThemeProvider } from './context/ThemeContext';
import { AppProvider } from './context/AppContext';
import { StockConfigProvider } from './context/StockConfigContext';
import { AdminLayoutProvider } from './context/AdminLayoutContext';
import { useLocation } from 'react-router-dom';
import useVisitorTracking from './hooks/useVisitorTracking';
import WhatsAppButton from './components/common/WhatsAppButton';
import ServerWakeUp from './components/common/ServerWakeUp';

const AppContent = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  
  // Activer le tracking des visiteurs (heartbeat automatique)
  useVisitorTracking();

  return (
    <div className="min-h-screen bg-apple-white dark:bg-[#0b0e14] text-apple-dark dark:text-white flex flex-col transition-colors duration-500">
      <ServerWakeUp />
      <TopProgressBar />
      {!isAdminRoute && <Navbar />}
      {!isAdminRoute && <CartDrawer />} 
      {/* Bouton WhatsApp flottant sur toutes les pages client */}
      {!isAdminRoute && <WhatsAppButton />}
      <main className={`flex-grow ${isAdminRoute ? '' : 'pt-24 md:pt-32 pb-24 md:pb-0'}`}>
          <AppRouter />
      </main>
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <BottomNav />}
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <StockConfigProvider>
          <AdminLayoutProvider>
            <BrowserRouter>
              <AuthProvider>
                <CartProvider>
                  <ToastProvider>
                    <AppContent />
                  </ToastProvider>
                </CartProvider>
              </AuthProvider>
            </BrowserRouter>
          </AdminLayoutProvider>
        </StockConfigProvider>
      </AppProvider>
    </ThemeProvider>
  );
}

export default App;
