import { ArrowRight, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { HERO_IMAGE } from '../data/products';
import { useStore } from '../context/StoreContext';
import { PageRoute } from '../types/store';
import { ProductCard } from '../components/ProductCard';

interface HomePageProps {
  onNavigate: (page: PageRoute) => void;
  onSelectProduct: (productId: string) => void;
}

export function HomePage({ onNavigate, onSelectProduct }: HomePageProps) {
  const { products } = useStore();
  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);

  return (
    <div>
      {/* Section 1: Hero Banner */}
      <section className="relative bg-[#3B0812] text-[#FAF6EE] overflow-hidden">
        <div className="max-w-[1280px] mx-auto grid lg:grid-cols-12 items-stretch min-h-[520px] lg:min-h-[600px]">
          <div className="lg:col-span-6 flex flex-col justify-center px-4 sm:px-8 lg:px-10 py-14 lg:py-20 z-10">
            <p className="text-xs tracking-[0.18em] uppercase text-[#E6C785] font-medium">
              22K Temple Craft · 916 BIS Hallmarked
            </p>
            <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-[58px] font-semibold leading-[1.06] text-[#FAF6EE] [text-wrap:balance]">
              Royal South Indian Bridal Jewellery
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#FAF6EE]/85 leading-relaxed max-w-xl">
              Discover heirloom Nakshi Harams, Kemp Temple Necklaces, Pearl Jhumkas, and Vaddanams sculpted for sacred Muhurtham mornings.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate(PageRoute.Explore)}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#E6C785] text-[#241418] text-sm font-semibold hover:bg-[#FAF6EE] transition-colors whitespace-nowrap"
              >
                <span>Explore 54 Creations</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate(PageRoute.OrderTracking)}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg border border-[#E6C785]/50 text-[#FAF6EE] text-sm font-medium hover:bg-[#FAF6EE]/10 transition-colors whitespace-nowrap"
              >
                <span>Track Order Location</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[300px] lg:min-h-full">
            <img
              src={HERO_IMAGE}
              alt="Swarna Mahal Royal South Indian Bridal Gold Temple Jewellery Ensemble"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div
              className="hidden lg:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#3B0812] to-transparent"
              aria-hidden="true"
            />
          </div>
        </div>
      </section>

      {/* Trust Strip directly below hero */}
      <section className="bg-[#F3ECE0] border-b border-[#B8862D]/20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#6A1222] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#241418]">100% 916 BIS Hallmarked Gold</p>
              <p className="text-xs text-[#66544E] mt-0.5">Every ornament includes HUID assay verification</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Truck className="w-5 h-5 text-[#6A1222] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#241418]">Insured Pan-India Vault Delivery</p>
              <p className="text-xs text-[#66544E] mt-0.5">Live hub-by-hub tracking until doorstep handoff</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-[#6A1222] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#241418]">Pay Online or Cash on Delivery</p>
              <p className="text-xs text-[#66544E] mt-0.5">Transparent 3% Jewellery GST billing at checkout</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Signature Bridal Collection */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium tracking-[0.15em] uppercase text-[#875F18]">
              Signature Bridal Vault
            </p>
            <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#241418]">
              The Muhurtham Six
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate(PageRoute.Explore)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6A1222] hover:underline whitespace-nowrap"
          >
            <span>View All 54 Pieces</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} onSelect={onSelectProduct} />
          ))}
        </div>
      </section>

      {/* Section 3: Craftsmanship Story */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="bg-[#FFFDF8] border border-[#B8862D]/25 rounded-2xl p-8 sm:p-12 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <p className="text-xs font-medium tracking-[0.15em] uppercase text-[#875F18]">
              Chennai · Coimbatore · Madurai
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#241418] [text-wrap:balance]">
              Hand-Sculpted Nakshi & Kemp Craftsmanship Passed Across Three Generations
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#66544E] leading-relaxed max-w-2xl">
              From embossed Goddess Lakshmi coins on our Kasu Malas to hand-foiled crimson Kemp stones set in solid 22K gold, every Swarna Mahal heirloom is weighed, hallmarked, and finished by master temple artisans.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <button
              type="button"
              onClick={() => onNavigate(PageRoute.About)}
              className="px-6 py-3 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-sm font-medium hover:bg-[#4A0B17] transition-colors whitespace-nowrap"
            >
              Read Our Heritage Story
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
