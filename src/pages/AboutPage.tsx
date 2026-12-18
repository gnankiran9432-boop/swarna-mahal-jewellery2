import { ArrowRight, Award, Gem, ShieldCheck } from 'lucide-react';
import { HERO_IMAGE } from '../data/products';
import { PageRoute } from '../types/store';

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      <section className="grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-medium tracking-[0.15em] uppercase text-[#875F18]">
            Our Heritage · Since 1968
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#241418] leading-[1.08] [text-wrap:balance]">
            Custodians of South Indian Temple Gold Craftsmanship
          </h1>
          <p className="text-base text-[#66544E] leading-relaxed">
            Founded in Mylapore, Chennai, Swarna Mahal partners directly with hereditary goldsmith families across Kumbakonam, Coimbatore, Madurai, and Thrissur. Every bridal Haram, Kemp Necklace, Oddiyanam, and Jhumka is chiseled in 22K 916 BIS hallmarked gold.
          </p>
          <button
            type="button"
            onClick={() => onNavigate(PageRoute.Explore)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-sm font-medium hover:bg-[#4A0B17] transition-colors"
          >
            <span>Explore Our 54 Creations</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="lg:col-span-6 aspect-[16/10] rounded-2xl overflow-hidden border border-[#B8862D]/25 bg-[#F3ECE0]">
          <img
            src={HERO_IMAGE}
            alt="Swarna Mahal Temple Gold Heritage Craftsmanship"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      <section className="grid sm:grid-cols-3 gap-6">
        <div className="bg-[#FFFDF8] border border-[#B8862D]/20 rounded-xl p-6 space-y-2.5">
          <Award className="w-6 h-6 text-[#6A1222]" />
          <h2 className="font-display text-2xl font-semibold text-[#241418]">
            01. Nakshi Temple Relief
          </h2>
          <p className="text-sm text-[#66544E] leading-relaxed">
            Each Goddess Lakshmi, peacock, and lotus motif is raised by hand using fine steel chisels and pitch beds before receiving our signature antique geru finish.
          </p>
        </div>

        <div className="bg-[#FFFDF8] border border-[#B8862D]/20 rounded-xl p-6 space-y-2.5">
          <Gem className="w-6 h-6 text-[#6A1222]" />
          <h2 className="font-display text-2xl font-semibold text-[#241418]">
            02. Hand-Foiled Kemp Stones
          </h2>
          <p className="text-sm text-[#66544E] leading-relaxed">
            Authentic Nagercoil Kemp cabochon rubies and emeralds are bezel-set over reflective silver-gold foil so they glow softly under wedding mandap lighting.
          </p>
        </div>

        <div className="bg-[#FFFDF8] border border-[#B8862D]/20 rounded-xl p-6 space-y-2.5">
          <ShieldCheck className="w-6 h-6 text-[#6A1222]" />
          <h2 className="font-display text-2xl font-semibold text-[#241418]">
            03. 916 BIS HUID Assurance
          </h2>
          <p className="text-sm text-[#66544E] leading-relaxed">
            Every ornament carries laser-etched 6-digit BIS HUID hallmarking, transparent net-weight invoicing, and 100% buyback value guarantee.
          </p>
        </div>
      </section>
    </div>
  );
}
