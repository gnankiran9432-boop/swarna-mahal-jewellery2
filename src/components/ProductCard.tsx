import { useState } from 'react';
import { Heart, ShoppingBag, Check } from 'lucide-react';
import { Product } from '../types/store';
import { formatINR } from '../utils/format';
import { useStore } from '../context/StoreContext';
import { MotifArtwork } from './MotifArtwork';

interface ProductCardProps {
  product: Product;
  onSelect: (productId: string) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  const { isInWishlist, toggleWishlist, addToCart } = useStore();
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const wishlisted = isInWishlist(product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.inStock) return;
    addToCart(product.id, product.variants[0], 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <article
      onClick={() => onSelect(product.id)}
      className="group cursor-pointer flex flex-col bg-[#FFFDF8] border border-[#B8862D]/20 rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(74,11,23,0.08)]"
    >
      <div className="relative aspect-[4/3] w-full bg-[#F3ECE0] overflow-hidden">
        {!imgError ? (
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <MotifArtwork motif={product.motifType} title={product.name} />
        )}

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          className={`absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center transition-colors shadow-sm ${
            wishlisted
              ? 'bg-[#6A1222] text-[#FAF6EE]'
              : 'bg-[#FFFDF8]/90 text-[#241418] hover:bg-[#6A1222] hover:text-[#FAF6EE]'
          }`}
        >
          <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="flex flex-col flex-1 p-5 gap-3">
        <div className="flex items-center justify-between gap-2 text-xs text-[#66544E]">
          <span className="truncate">
            {product.category} <span aria-hidden="true">·</span> {product.weightGrams}g <span aria-hidden="true">·</span> {product.purity.split(' ')[0] || '22K'}
          </span>
          {product.tag && (
            <span className="text-[#875F18] font-medium shrink-0">{product.tag}</span>
          )}
        </div>

        <h3 className="font-display text-xl font-semibold text-[#241418] leading-snug line-clamp-1 group-hover:text-[#6A1222] transition-colors">
          {product.name}
        </h3>

        <p className="text-sm text-[#66544E] line-clamp-2 leading-relaxed">
          {product.craftStyle} · {product.origin}
        </p>

        <div className="mt-auto pt-3 border-t border-[#B8862D]/15 flex items-center justify-between gap-3">
          <div>
            <span className="text-base font-semibold text-[#241418] tabular-nums">
              {formatINR(product.priceInr)}
            </span>
          </div>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={handleAddToCart}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              !product.inStock
                ? 'bg-[#EAE0CE] text-[#66544E] cursor-not-allowed'
                : justAdded
                  ? 'bg-[#2E5A36] text-white'
                  : 'bg-[#6A1222] text-[#FAF6EE] hover:bg-[#4A0B17]'
            }`}
          >
            {product.inStock ? (
              justAdded ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />
            ) : null}
            <span>{!product.inStock ? 'Out of Stock' : justAdded ? 'Added' : 'Add to Bag'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
