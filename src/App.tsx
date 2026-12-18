import { useState } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { AuthGate } from './components/AuthGate';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { PageRoute } from './types/store';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { WishlistPage } from './pages/WishlistPage';
import { CartPage } from './pages/CartPage';
import { AddressPage } from './pages/AddressPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function StoreShell() {
  const { authSession, adminToken, toastMessage } = useStore();
  const [currentPage, setCurrentPage] = useState<PageRoute>(PageRoute.Home);
  const [selectedProductId, setSelectedProductId] = useState<string>('sm-001');
  const [latestOrderId, setLatestOrderId] = useState<string | null>(null);

  const handleNavigate = (page: PageRoute) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (currentPage === PageRoute.AdminLogin) {
    return (
      <>
        <AdminLoginPage
          onNavigate={handleNavigate}
          onLoginSuccess={() => handleNavigate(PageRoute.AdminDashboard)}
        />
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#4A0B17] text-[#FAF6EE] text-xs sm:text-sm font-medium shadow-[0_12px_30px_rgba(36,20,24,0.28)] border border-[#E6C785]/35"
          >
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  if (currentPage === PageRoute.AdminDashboard) {
    if (!adminToken) {
      return (
        <AdminLoginPage
          onNavigate={handleNavigate}
          onLoginSuccess={() => handleNavigate(PageRoute.AdminDashboard)}
        />
      );
    }
    return (
      <>
        <AdminDashboardPage onNavigate={handleNavigate} />
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#4A0B17] text-[#FAF6EE] text-xs sm:text-sm font-medium shadow-[0_12px_30px_rgba(36,20,24,0.28)] border border-[#E6C785]/35"
          >
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  if (!authSession) {
    return <AuthGate onOpenAdmin={() => handleNavigate(PageRoute.AdminLogin)} />;
  }

  const handleSelectProduct = (productId: string) => {
    setSelectedProductId(productId);
    setCurrentPage(PageRoute.ProductDetails);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOrderConfirmed = (orderId: string) => {
    setLatestOrderId(orderId);
    setCurrentPage(PageRoute.OrderTracking);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6EE] text-[#241418]">
      <Navbar currentPage={currentPage} onNavigate={handleNavigate} />

      <main className="flex-1">
        {currentPage === PageRoute.Home && (
          <HomePage onNavigate={handleNavigate} onSelectProduct={handleSelectProduct} />
        )}
        {currentPage === PageRoute.Explore && (
          <ExplorePage onSelectProduct={handleSelectProduct} />
        )}
        {currentPage === PageRoute.ProductDetails && (
          <ProductDetailsPage
            productId={selectedProductId}
            onNavigate={handleNavigate}
            onSelectProduct={handleSelectProduct}
          />
        )}
        {currentPage === PageRoute.Wishlist && (
          <WishlistPage onNavigate={handleNavigate} onSelectProduct={handleSelectProduct} />
        )}
        {currentPage === PageRoute.Cart && (
          <CartPage onNavigate={handleNavigate} onSelectProduct={handleSelectProduct} />
        )}
        {currentPage === PageRoute.DeliveryAddress && (
          <AddressPage onNavigate={handleNavigate} />
        )}
        {currentPage === PageRoute.Checkout && (
          <CheckoutPage onNavigate={handleNavigate} onOrderConfirmed={handleOrderConfirmed} />
        )}
        {currentPage === PageRoute.OrderTracking && (
          <OrderTrackingPage initialOrderId={latestOrderId} onNavigate={handleNavigate} />
        )}
        {currentPage === PageRoute.About && <AboutPage onNavigate={handleNavigate} />}
        {currentPage === PageRoute.Contact && <ContactPage />}
      </main>

      <Footer onNavigate={handleNavigate} />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#4A0B17] text-[#FAF6EE] text-xs sm:text-sm font-medium shadow-[0_12px_30px_rgba(36,20,24,0.28)] border border-[#E6C785]/35"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <StoreShell />
    </StoreProvider>
  );
}
