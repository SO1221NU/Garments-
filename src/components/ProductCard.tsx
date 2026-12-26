import React, { useState } from 'react';
import { Product } from '../types';
import { useShop } from '../context/ShopContext';
import { formatPrice } from '../utils/currency';
import { getProductShareUrl } from '../utils/share';
import { Heart, ShoppingBag, Eye, Star, Check, Share2 } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, setSelectedProductForModal, wishlist, toggleWishlist } = useShop();
  const [isHovered, setIsHovered] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || 'M');
  const [isAddedRecently, setIsAddedRecently] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const isWishlisted = wishlist.includes(product.id);
  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= 10;
  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, selectedSize, 1);
    setIsAddedRecently(true);
    setTimeout(() => setIsAddedRecently(false), 1500);
  };

  const handleCardClick = () => {
    setSelectedProductForModal(product);
  };

  return (
    <div
      id={`product-card-${product.id}`}
      onClick={handleCardClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative flex flex-col bg-white rounded-lg sm:rounded-xl border border-neutral-200/80 overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer h-full"
    >
      {/* Product Image Area */}
      <div className="relative aspect-[3/4] w-full bg-neutral-100 overflow-hidden shrink-0">
        {/* Main Image */}
        <img
          src={isHovered && product.images[1] ? product.images[1] : product.images[0]}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center transition-all duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Badges */}
        <div className="absolute top-1.5 left-1.5 sm:top-3 sm:left-3 flex flex-col gap-1 sm:gap-1.5 z-10">
          {product.isBestSeller && (
            <span className="bg-neutral-900/90 backdrop-blur-sm text-white text-[8px] sm:text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-sm shadow-sm">
              Bestseller
            </span>
          )}
          {product.isNewArrival && (
            <span className="bg-amber-600 text-white text-[8px] sm:text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-sm shadow-sm">
              New
            </span>
          )}
          {isLowStock && (
            <span className="bg-rose-700 text-white text-[8px] sm:text-[10px] font-medium tracking-wider uppercase px-1.5 py-0.5 sm:px-2 rounded-sm">
              Only {product.stock} Left
            </span>
          )}
          {isOutOfStock && (
            <span className="bg-neutral-800 text-neutral-300 text-[8px] sm:text-[10px] font-medium tracking-wider uppercase px-1.5 py-0.5 sm:px-2 rounded-sm">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className="absolute top-1.5 right-1.5 sm:top-3 sm:right-3 p-1.5 sm:p-2 rounded-full bg-white/85 hover:bg-white text-neutral-800 shadow-sm backdrop-blur-sm transition-all hover:scale-110 z-10"
          aria-label="Toggle Wishlist"
        >
          <Heart
            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-colors ${
              isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-neutral-700'
            }`}
          />
        </button>

        {/* Rating Pill on Mobile Image Corner (Flipkart / Meesho style) */}
        <div className="sm:hidden absolute bottom-1.5 left-1.5 z-10 flex items-center gap-0.5 bg-white/90 backdrop-blur-sm px-1.5 py-0.5 rounded text-[10px] font-semibold text-neutral-900 shadow-xs tabular-nums">
          <span>{product.rating.toFixed(1)}</span>
          <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
          <span className="text-neutral-400 font-normal">({product.reviewsCount})</span>
        </div>

        {/* Hover Quick Actions Bar (Desktop/Tablet) */}
        <div className="hidden sm:flex absolute inset-x-3 bottom-3 items-center gap-2 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-200 z-10">
          <button
            onClick={handleQuickAdd}
            disabled={isOutOfStock}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold uppercase tracking-wider shadow-lg transition-all ${
              isOutOfStock
                ? 'bg-neutral-300 text-neutral-500 cursor-not-allowed'
                : isAddedRecently
                ? 'bg-emerald-600 text-white'
                : 'bg-neutral-900 hover:bg-neutral-800 text-white active:scale-95'
            }`}
          >
            {isAddedRecently ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : isOutOfStock ? (
              <span>Out of Stock</span>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Add to Bag</span>
              </>
            )}
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setSelectedProductForModal(product);
            }}
            className="p-2.5 rounded-lg bg-white/95 hover:bg-white text-neutral-800 shadow-md backdrop-blur-sm transition-all hover:scale-105"
            title="Quick View Details"
          >
            <Eye className="w-4 h-4" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              const url = getProductShareUrl(product.id);
              navigator.clipboard.writeText(url);
              setCopiedShare(true);
              setTimeout(() => setCopiedShare(false), 2000);
            }}
            className="p-2.5 rounded-lg bg-white/95 hover:bg-white text-neutral-800 shadow-md backdrop-blur-sm transition-all hover:scale-105 relative"
            title="Copy Public Product Link for Friends"
          >
            {copiedShare ? (
              <Check className="w-4 h-4 text-emerald-600" />
            ) : (
              <Share2 className="w-4 h-4" />
            )}
            {copiedShare && (
              <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-black text-white text-[9px] px-1.5 py-0.5 rounded shadow whitespace-nowrap">
                Link Copied!
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Product Content Details */}
      <div className="p-2.5 sm:p-4 flex flex-col flex-1 justify-between min-w-0">
        <div className="min-w-0">
          {/* Category & Rating */}
          <div className="flex items-center justify-between gap-1 text-xs text-neutral-500 mb-0.5 sm:mb-1">
            <span className="uppercase tracking-wider font-semibold text-[9px] sm:text-[11px] text-neutral-400 truncate">
              {product.category}
            </span>
            <div className="hidden sm:flex items-center gap-1 text-neutral-700 shrink-0 tabular-nums">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span className="font-medium text-xs">{product.rating.toFixed(1)}</span>
              <span className="text-[10px] text-neutral-400">({product.reviewsCount})</span>
            </div>
          </div>

          {/* Product Title */}
          <h3 className="font-medium text-xs sm:text-sm text-neutral-900 group-hover:text-neutral-600 transition-colors line-clamp-2 sm:line-clamp-1 leading-snug">
            {product.name}
          </h3>

          {/* Fit or Material note (hidden on compact mobile cards to align rows) */}
          <p className="hidden sm:block text-xs text-neutral-400 mt-0.5 line-clamp-1">
            {product.fit}
          </p>
        </div>

        {/* Price & Actions */}
        <div className="mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-2">
          {/* Price Row */}
          <div className="flex items-baseline flex-wrap gap-x-1.5 gap-y-0.5 tabular-nums">
            <span className="text-sm sm:text-base font-semibold text-neutral-900">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-[10px] sm:text-xs text-neutral-400 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
            {discountPercent > 0 && (
              <span className="text-[10px] sm:hidden font-semibold text-emerald-700">
                {discountPercent}% off
              </span>
            )}
          </div>

          {/* Inline Quick Sizes (Desktop/Tablet) */}
          <div className="hidden sm:flex items-center gap-1 overflow-x-auto" onClick={(e) => e.stopPropagation()}>
            {product.sizes.slice(0, 4).map((size) => (
              <button
                key={size}
                onClick={() => setSelectedSize(size)}
                className={`text-[10px] px-1.5 py-0.5 rounded border transition-colors ${
                  selectedSize === size
                    ? 'border-neutral-900 bg-neutral-900 text-white font-bold'
                    : 'border-neutral-200 text-neutral-600 hover:border-neutral-400'
                }`}
              >
                {size}
              </button>
            ))}
          </div>

          {/* Mobile Quick Add Button */}
          <button
            onClick={handleQuickAdd}
            disabled={isOutOfStock}
            className={`sm:hidden w-full flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-[11px] font-semibold transition-colors ${
              isOutOfStock
                ? 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                : isAddedRecently
                ? 'bg-emerald-600 text-white'
                : 'bg-neutral-900 text-white active:scale-[0.98]'
            }`}
          >
            {isAddedRecently ? (
              <>
                <Check className="w-3 h-3" />
                <span>Added</span>
              </>
            ) : isOutOfStock ? (
              <span>Sold Out</span>
            ) : (
              <>
                <ShoppingBag className="w-3 h-3" />
                <span>Add to Bag</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
