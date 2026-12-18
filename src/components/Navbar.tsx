import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { PageRoute } from '../types/store';
import { useStore } from '../context/StoreContext';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
}

export function Navbar({ currentPage, onNavigate }: NavbarProps) {
  const { authSession, cartCount, wishlistIds, orders, logoutSession } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{ label: string; page: PageRoute }> = [
    { label: 'Home', page: PageRoute.Home },
    { label: 'Explore', page: PageRoute.Explore },
    {
      label: wishlistIds.length > 0 ? `Wishlist (${wishlistIds.length})` : 'Wishlist',
      page: PageRoute.Wishlist,
    },
    { label: 'About', page: PageRoute.About },
    { label: 'Contact', page: PageRoute.Contact },
  ];

  const handleNav = (page: PageRoute) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FAF6EE]/95 backdrop-blur-md border-b border-[#B8862D]/20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => handleNav(PageRoute.Home)}
            className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#6A1222] whitespace-nowrap shrink-0 text-left"
          >
            Swarna Mahal
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#241418]">
            {navItems.map((item) => {
              const active = currentPage === item.page;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => handleNav(item.page)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#6A1222] ${
                    active ? 'text-[#6A1222] font-semibold' : 'text-[#241418]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#6A1222]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary CTA action + mobile toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav(PageRoute.Cart)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-xs sm:text-sm font-medium hover:bg-[#4A0B17] transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="tabular-nums">Bag ({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open navigation menu'}
              className="md:hidden p-2 rounded-lg text-[#241418] hover:bg-[#F3ECE0] min-w-[44px] min-h-[44px] flex items-center justify-center"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#B8862D]/20 bg-[#FFFDF8] px-4 py-4 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.page)}
                className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                  currentPage === item.page
                    ? 'bg-[#6A1222] text-[#FAF6EE]'
                    : 'text-[#241418] hover:bg-[#F3ECE0]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav(PageRoute.DeliveryAddress)}
              className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                currentPage === PageRoute.DeliveryAddress
                  ? 'bg-[#6A1222] text-[#FAF6EE]'
                  : 'text-[#241418] hover:bg-[#F3ECE0]'
              }`}
            >
              Delivery Address
            </button>
            <button
              type="button"
              onClick={() => handleNav(PageRoute.OrderTracking)}
              className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                currentPage === PageRoute.OrderTracking
                  ? 'bg-[#6A1222] text-[#FAF6EE]'
                  : 'text-[#241418] hover:bg-[#F3ECE0]'
              }`}
            >
              Track Orders ({orders.length})
            </button>
            {authSession && (
              <div className="pt-3 mt-2 border-t border-[#B8862D]/20 flex items-center justify-between px-3 text-xs text-[#66544E]">
                <span className="truncate">{authSession.email}</span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logoutSession();
                  }}
                  className="text-[#6A1222] font-medium shrink-0 ml-3"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Non-sticky patron utility strip for immediate access to Track Orders, Address, and Account */}
      {authSession && (
        <div className="bg-[#F3ECE0] border-b border-[#B8862D]/15 text-xs text-[#66544E]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 truncate">
              <span className="font-medium text-[#241418] truncate">{authSession.fullName}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums shrink-0">{authSession.mobile}</span>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => handleNav(PageRoute.DeliveryAddress)}
                className={`hover:text-[#6A1222] transition-colors whitespace-nowrap ${
                  currentPage === PageRoute.DeliveryAddress ? 'text-[#6A1222] font-semibold' : ''
                }`}
              >
                Delivery Address
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => handleNav(PageRoute.OrderTracking)}
                className={`hover:text-[#6A1222] transition-colors whitespace-nowrap tabular-nums ${
                  currentPage === PageRoute.OrderTracking ? 'text-[#6A1222] font-semibold' : ''
                }`}
              >
                Track Orders ({orders.length})
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={logoutSession}
                className="text-[#6A1222] hover:underline whitespace-nowrap"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
