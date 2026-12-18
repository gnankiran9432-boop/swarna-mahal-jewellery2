import { ShieldCheck } from 'lucide-react';
import { PageRoute } from '../types/store';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const go = (page: PageRoute) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#4A0B17] text-[#FAF6EE] mt-20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <p className="font-display text-2xl font-semibold text-[#FAF6EE]">Swarna Mahal</p>
          <p className="mt-3 text-sm text-[#FAF6EE]/80 leading-relaxed">
            South Indian Bridal Temple Jewellery crafted in 22K 916 BIS hallmarked gold by master goldsmiths across Chennai, Coimbatore, and Madurai.
          </p>
        </div>

        <div>
          <h4 className="font-display text-lg font-semibold text-[#E6C785] mb-3">Boutique</h4>
          <ul className="space-y-2 text-sm text-[#FAF6EE]/80">
            <li>
              <button type="button" onClick={() => go(PageRoute.Home)} className="hover:text-[#E6C785] transition-colors">
                Home
              </button>
            </li>
            <li>
              <button type="button" onClick={() => go(PageRoute.Explore)} className="hover:text-[#E6C785] transition-colors">
                Explore 54 Creations
              </button>
            </li>
            <li>
              <button type="button" onClick={() => go(PageRoute.Wishlist)} className="hover:text-[#E6C785] transition-colors">
                Saved Wishlist
              </button>
            </li>
            <li>
              <button type="button" onClick={() => go(PageRoute.Cart)} className="hover:text-[#E6C785] transition-colors">
                Shopping Bag
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-lg font-semibold text-[#E6C785] mb-3">Patron Services</h4>
          <ul className="space-y-2 text-sm text-[#FAF6EE]/80">
            <li>
              <button type="button" onClick={() => go(PageRoute.DeliveryAddress)} className="hover:text-[#E6C785] transition-colors">
                Delivery Address Book
              </button>
            </li>
            <li>
              <button type="button" onClick={() => go(PageRoute.OrderTracking)} className="hover:text-[#E6C785] transition-colors">
                Track Shipment & Location
              </button>
            </li>
            <li>
              <button type="button" onClick={() => go(PageRoute.About)} className="hover:text-[#E6C785] transition-colors">
                Heritage & Hallmarking
              </button>
            </li>
            <li>
              <button type="button" onClick={() => go(PageRoute.Contact)} className="hover:text-[#E6C785] transition-colors">
                Bridal Concierge & Contact
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-lg font-semibold text-[#E6C785] mb-3">Flagship Salon</h4>
          <p className="text-sm text-[#FAF6EE]/80 leading-relaxed">
            No. 42, North Usman Road, T. Nagar, Chennai 600017, Tamil Nadu
          </p>
          <p className="mt-2 text-sm text-[#E6C785] tabular-nums">+91 44 2815 4900</p>
          <p className="mt-1 text-xs text-[#FAF6EE]/70">Open Daily · 10:30 AM – 8:30 PM</p>
        </div>
      </div>

      <div className="border-t border-[#FAF6EE]/15">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#FAF6EE]/75">
          <span>© 2026 Swarna Mahal Heritage Jewellers. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-4">
            <span>916 BIS Hallmarked · Insured Pan-India Vault Delivery</span>
            <button
              type="button"
              onClick={() => go(PageRoute.AdminLogin)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md border border-[#E6C785]/60 text-[#E6C785] font-semibold hover:bg-[#E6C785] hover:text-[#241418] transition-colors whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Login</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
