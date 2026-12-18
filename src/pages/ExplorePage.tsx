import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES } from '../data/products';
import { useStore } from '../context/StoreContext';
import { JewelleryCategory } from '../types/store';
import { ProductCard } from '../components/ProductCard';

interface ExplorePageProps {
  onSelectProduct: (productId: string) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'weight-desc';
type PriceBand = 'all' | 'under-2l' | '2l-5l' | 'above-5l';

export function ExplorePage({ onSelectProduct }: ExplorePageProps) {
  const { products } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<JewelleryCategory>(JewelleryCategory.All);
  const [priceBand, setPriceBand] = useState<PriceBand>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [visibleCount, setVisibleCount] = useState(18);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((product) => {
      if (selectedCategory !== JewelleryCategory.All && product.category !== selectedCategory) {
        return false;
      }
      if (priceBand === 'under-2l' && product.priceInr >= 200000) return false;
      if (priceBand === '2l-5l' && (product.priceInr < 200000 || product.priceInr > 500000)) return false;
      if (priceBand === 'above-5l' && product.priceInr <= 500000) return false;
      if (q) {
        const hay = `${product.name} ${product.category} ${product.craftStyle} ${product.stoneType} ${product.origin}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.priceInr - b.priceInr);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.priceInr - a.priceInr);
    else if (sortBy === 'weight-desc') sorted.sort((a, b) => b.weightGrams - a.weightGrams);

    return sorted;
  }, [products, searchQuery, selectedCategory, priceBand, sortBy]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);

  const handleCategoryChange = (cat: JewelleryCategory) => {
    setSelectedCategory(cat);
    setVisibleCount(18);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory(JewelleryCategory.All);
    setPriceBand('all');
    setSortBy('featured');
    setVisibleCount(18);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="max-w-2xl">
        <p className="text-xs font-medium tracking-[0.15em] uppercase text-[#875F18]">
          Complete Bridal Catalogue
        </p>
        <h1 className="mt-1.5 font-display text-3xl sm:text-5xl font-semibold text-[#241418]">
          Explore 54 South Indian Creations
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#66544E]">
          Filter across traditional Harams, Kemp Necklaces, Jhumkas, Vaddanams, Antique Bangles, and Muhurtham Bridal Suites.
        </p>
      </div>

      {/* Search & Filter Controls */}
      <div className="mt-8 bg-[#FFFDF8] border border-[#B8862D]/20 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-[#875F18] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search haram, temple necklace, jhumka, vaddanam, kemp..."
              aria-label="Search jewellery catalogue"
              className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/25 text-sm text-[#241418] placeholder:text-[#66544E]/60 focus:border-[#6A1222] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#66544E] hover:text-[#241418]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-3">
            <select
              value={priceBand}
              onChange={(e) => setPriceBand(e.target.value as PriceBand)}
              aria-label="Filter by price range"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/25 text-sm text-[#241418] focus:border-[#6A1222] focus:outline-none"
            >
              <option value="all">All Prices</option>
              <option value="under-2l">Under ₹2,00,000</option>
              <option value="2l-5l">₹2,00,000 – ₹5,00,000</option>
              <option value="above-5l">Above ₹5,00,000</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <div className="relative">
              <SlidersHorizontal className="w-4 h-4 text-[#875F18] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort products"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/25 text-sm text-[#241418] focus:border-[#6A1222] focus:outline-none"
              >
                <option value="featured">Sort: Featured Heritage</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="weight-desc">Gold Weight: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Segmented Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            const count =
              category === JewelleryCategory.All
                ? products.length
                : products.filter((p) => p.category === category).length;

            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryChange(category)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#6A1222] text-[#FAF6EE]'
                    : 'bg-[#F3ECE0] text-[#241418] hover:bg-[#B8862D]/20'
                }`}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Summary */}
      <div className="mt-6 flex items-center justify-between text-xs text-[#66544E]">
        <span className="tabular-nums">
          Showing {visibleProducts.length} of {filteredProducts.length} creations
        </span>
        {(searchQuery || selectedCategory !== JewelleryCategory.All || priceBand !== 'all') && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-[#6A1222] font-medium hover:underline"
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* Product Grid */}
      {visibleProducts.length === 0 ? (
        <div className="mt-10 bg-[#FFFDF8] border border-[#B8862D]/20 rounded-2xl p-12 text-center">
          <p className="font-display text-2xl font-semibold text-[#241418]">
            No creations matched your search
          </p>
          <p className="mt-2 text-sm text-[#66544E]">
            Try clearing your search term or selecting a different bridal category.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 px-5 py-2.5 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-sm font-medium hover:bg-[#4A0B17]"
          >
            Show All 54 Jewellery Pieces
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} onSelect={onSelectProduct} />
            ))}
          </div>

          {visibleCount < filteredProducts.length && (
            <div className="mt-12 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + 18)}
                className="px-6 py-3 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-sm font-medium hover:bg-[#4A0B17] transition-colors"
              >
                Load More Creations ({filteredProducts.length - visibleCount} remaining)
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(filteredProducts.length)}
                className="px-5 py-3 rounded-lg border border-[#6A1222]/40 text-[#6A1222] text-sm font-medium hover:bg-[#6A1222]/5 transition-colors"
              >
                View All
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
