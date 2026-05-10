import { useState } from 'react';
import { Toaster } from '@/app/components/ui/sonner';
import { CartProvider } from '@/context/CartContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { Navbar } from '@/app/components/Navbar';
import { Footer } from '@/app/components/Footer';
import { HomePage } from '@/app/components/HomePage';
import { ShopPage } from '@/app/components/ShopPage';
import { ProductDetailPage } from '@/app/components/ProductDetailPage';
import { CartPage } from '@/app/components/CartPage';
import { CheckoutPage } from '@/app/components/CheckoutPage';
import { AccountPage } from '@/app/components/AccountPage';
import { AdminDashboard } from '@/app/components/AdminDashboard';
import { ServicesPage } from '@/app/components/ServicesPage';
import { AboutPage } from '@/app/components/AboutPage';
import { LoginPage } from '@/app/components/LoginPage';
import { RegisterPage } from '@/app/components/RegisterPage';
import type { Product } from '@/types';

type Page = 'home' | 'shop' | 'services' | 'about' | 'cart' | 'checkout' | 'account' | 'admin' | 'product-detail' | 'login' | 'register';

function AppContent() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { isAuthenticated, isAdmin, loading } = useAuth();

  const handleNavigate = (page: string) => {
    if (page === 'admin' && !isAdmin) { setCurrentPage('login'); return; }
    if (page === 'account' && !isAuthenticated) { setCurrentPage('login'); return; }
    if (page === 'checkout' && !true) { /* allow guest checkout */ }
    setCurrentPage(page as Page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setCurrentPage('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = () => {
    setCurrentPage(isAdmin ? 'admin' : 'home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Show loading screen while session loads
  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center">
        <div className="text-center">
          <p className="font-['Playfair_Display'] text-3xl text-[#1C1C1E] mb-2">HSP</p>
          <div className="w-6 h-6 border-2 border-[#C9A45C] border-t-transparent rounded-full animate-spin mx-auto mt-4" />
        </div>
      </div>
    );
  }

  const hideShell = ['login', 'register'].includes(currentPage);

  const renderPage = () => {
    switch (currentPage) {
      case 'home': return <HomePage onNavigate={handleNavigate} onProductClick={handleProductClick} />;
      case 'shop': return <ShopPage onProductClick={handleProductClick} />;
      case 'services': return <ServicesPage />;
      case 'about': return <AboutPage />;
      case 'product-detail':
        return selectedProduct ? (
          <ProductDetailPage product={selectedProduct} onBack={() => setCurrentPage('shop')} onProductClick={handleProductClick} />
        ) : null;
      case 'cart': return <CartPage onNavigate={handleNavigate} onCheckout={() => handleNavigate('checkout')} />;
      case 'checkout': return <CheckoutPage onNavigate={handleNavigate} />;
      case 'account':
        return isAuthenticated ? <AccountPage /> : <LoginPage onNavigate={handleNavigate} onLoginSuccess={handleLoginSuccess} />;
      case 'admin':
        return isAdmin ? <AdminDashboard /> : <LoginPage onNavigate={handleNavigate} onLoginSuccess={handleLoginSuccess} />;
      case 'login': return <LoginPage onNavigate={handleNavigate} onLoginSuccess={handleLoginSuccess} />;
      case 'register': return <RegisterPage onNavigate={handleNavigate} />;
      default: return <HomePage onNavigate={handleNavigate} onProductClick={handleProductClick} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex flex-col">
      {!hideShell && <Navbar onNavigate={handleNavigate} currentPage={currentPage} />}
      <main className="flex-1">{renderPage()}</main>
      {!hideShell && <Footer onNavigate={handleNavigate} />}
      <Toaster position="bottom-right" />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </AuthProvider>
  );
}
