import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Heart, Minus, Plus, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { PageRoute } from '../types/store';
import { formatINR } from '../utils/format';
import { useStore } from '../context/StoreContext';
import { MotifArtwork } from '../components/MotifArtwork';
import { ProductCard } from '../components/ProductCard';

interface ProductDetailsPageProps {
  productId: string;
  onNavigate: (page: PageRoute) => void;
  onSelectProduct: (productId: string) => void;
}

export function ProductDetailsPage({
  productId,
  onNavigate,
  onSelectProduct,
}: ProductDetailsPageProps) {
  const { products, isInWishlist, toggleWishlist, addToCart } = useStore();
  const product = products.find((p) => p.id === productId) || products[0];

  const [selectedVariant, setSelectedVariant] = useState(product?.variants?.[0] || '');
  const [quantity, setQuantity] = useState(1);
  const [activeView, setActiveView] = useState<'studio' | 'motif'>('studio');
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedVariant(product.variants[0] || '');
    setQuantity(1);
    setActiveView('studio');
    setImgError(false);
  }, [product]);

  if (!product) {
    return null;
  }

  const wishlisted = isInWishlist(product.id);
  const gstEstimate = Math.round(product.priceInr * 0.03);
  const related = products.filter(
    (p) => p.category === product.category && p.id !== product.id
  ).slice(0, 3);

  const handleBuyNow = () => {
    if (!product.inStock) return;
    addToCart(product.id, selectedVariant, quantity);
    onNavigate(PageRoute.DeliveryAddress);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button
        type="button"
        onClick={() => onNavigate(PageRoute.Explore)}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#6A1222] hover:underline mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Explore Jewellery</span>
      </button>

      <div className="grid lg:grid-cols-12 gap-10 items-start">
        {/* Left: Sticky Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
          <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#F3ECE0] border border-[#B8862D]/25">
            {activeView === 'studio' && !imgError ? (
              <img
                src={product.image}
                alt={product.name}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <MotifArtwork
                motif={product.motifType}
                title={`${product.craftStyle} · ${product.weightGrams}g 22K Motif Plate`}
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setActiveView('studio')}
              className={`py-2.5 px-4 rounded-lg text-xs font-medium border transition-colors ${
                activeView === 'studio'
                  ? 'bg-[#6A1222] text-[#FAF6EE] border-[#6A1222]'
                  : 'bg-[#FFFDF8] text-[#241418] border-[#B8862D]/25 hover:border-[#6A1222]'
              }`}
            >
              Studio Photograph
            </button>
            <button
              type="button"
              onClick={() => setActiveView('motif')}
              className={`py-2.5 px-4 rounded-lg text-xs font-medium border transition-colors ${
                activeView === 'motif'
                  ? 'bg-[#6A1222] text-[#FAF6EE] border-[#6A1222]'
                  : 'bg-[#FFFDF8] text-[#241418] border-[#B8862D]/25 hover:border-[#6A1222]'
              }`}
            >
              Nakshi Motif Blueprint
            </button>
          </div>
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-6 bg-[#FFFDF8] border border-[#B8862D]/25 rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#875F18]">
              {product.category} <span aria-hidden="true">·</span> {product.origin} <span aria-hidden="true">·</span> {product.purity}
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#241418]">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-semibold text-[#6A1222] tabular-nums">
                {formatINR(product.priceInr)}
              </span>
              <span className="text-xs text-[#66544E] tabular-nums">
                (+ {formatINR(gstEstimate)} 3% Jewellery GST at checkout)
              </span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#66544E] leading-relaxed">
            {product.description}
          </p>

          {/* Finish / Size Variant */}
          <div>
            <p className="text-xs font-semibold text-[#241418] mb-2">Select Finish / Specification</p>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((variant) => (
                <button
                  key={variant}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
                    selectedVariant === variant
                      ? 'bg-[#6A1222] text-[#FAF6EE] border-[#6A1222]'
                      : 'bg-[#FAF6EE] text-[#241418] border-[#B8862D]/30 hover:border-[#6A1222]'
                  }`}
                >
                  {variant}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-4">
              <div className="inline-flex items-center border border-[#B8862D]/35 rounded-lg bg-[#FAF6EE]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2.5 text-[#241418] hover:text-[#6A1222]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-semibold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="p-2.5 text-[#241418] hover:text-[#6A1222]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                  wishlisted
                    ? 'bg-[#6A1222]/10 border-[#6A1222] text-[#6A1222]'
                    : 'border-[#B8862D]/35 text-[#241418] hover:border-[#6A1222]'
                }`}
              >
                <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
                <span>{wishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                disabled={!product.inStock}
                onClick={() => addToCart(product.id, selectedVariant, quantity)}
                className="w-full py-3.5 px-5 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-sm font-medium hover:bg-[#4A0B17] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{product.inStock ? 'Add to Bag' : 'Out of Stock'}</span>
              </button>
              <button
                type="button"
                disabled={!product.inStock}
                onClick={handleBuyNow}
                className="w-full py-3.5 px-5 rounded-lg border border-[#6A1222] text-[#6A1222] text-sm font-semibold hover:bg-[#6A1222] hover:text-[#FAF6EE] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Check className="w-4 h-4" />
                <span>Buy Now (Address & Checkout)</span>
              </button>
            </div>
          </div>

          {/* Specifications Table */}
          <div className="pt-4 border-t border-[#B8862D]/20">
            <h2 className="font-display text-xl font-semibold text-[#241418] mb-3">
              Ornament Specifications
            </h2>
            <dl className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
              <div>
                <dt className="text-xs text-[#66544E]">Net Gold Weight</dt>
                <dd className="font-medium text-[#241418] tabular-nums">{product.weightGrams} grams</dd>
              </div>
              <div>
                <dt className="text-xs text-[#66544E]">Purity Standard</dt>
                <dd className="font-medium text-[#241418]">{product.purity}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#66544E]">Craftsmanship</dt>
                <dd className="font-medium text-[#241418]">{product.craftStyle}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#66544E]">Stones & Accents</dt>
                <dd className="font-medium text-[#241418]">{product.stoneType}</dd>
              </div>
            </dl>
          </div>

          <div className="pt-4 border-t border-[#B8862D]/20 grid sm:grid-cols-2 gap-3 text-xs text-[#66544E]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#875F18] shrink-0" />
              <span>BIS HUID Certificate Enclosed</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#875F18] shrink-0" />
              <span>Insured Delivery & COD Available</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#B8862D]/20">
          <h2 className="font-display text-3xl font-semibold text-[#241418] mb-6">
            Complementary {product.category}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} onSelect={onSelectProduct} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
