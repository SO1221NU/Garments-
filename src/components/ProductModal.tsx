import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { formatPrice } from '../utils/currency';
import { getProductShareUrl, getWhatsAppShareUrl } from '../utils/share';
import { 
  X, 
  Star, 
  ShoppingBag, 
  Heart, 
  Truck, 
  RefreshCw, 
  ShieldCheck, 
  Ruler, 
  Check, 
  Share2,
  ChevronRight,
  Copy,
  Smartphone,
  ExternalLink
} from 'lucide-react';

export const ProductModal: React.FC = () => {
  const { 
    selectedProductForModal, 
    setSelectedProductForModal, 
    addToCart, 
    wishlist, 
    toggleWishlist,
    setIsCheckoutOpen,
    setIsCartOpen
  } = useShop();

  const [selectedImgIndex, setSelectedImgIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'materials' | 'reviews'>('details');
  const [isCopied, setIsCopied] = useState(false);
  const [showSharePanel, setShowSharePanel] = useState(false);

  // Synchronize initial size and image index when product opens
  React.useEffect(() => {
    if (selectedProductForModal) {
      setSelectedImgIndex(0);
      setSelectedSize(selectedProductForModal.sizes[0] || 'M');
      setQuantity(1);
      setShowSizeGuide(false);
      setShowSharePanel(false);
      setActiveTab('details');
    }
  }, [selectedProductForModal]);

  if (!selectedProductForModal) return null;

  const product = selectedProductForModal;

  const isWishlisted = wishlist.includes(product.id);
  const isOutOfStock = product.stock === 0;

  const productShareUrl = getProductShareUrl(product.id);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, selectedSize, quantity);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(product, selectedSize, quantity);
    setSelectedProductForModal(null);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(productShareUrl);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div 
        className="relative bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={() => setSelectedProductForModal(null)}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/80 hover:bg-white text-neutral-800 shadow-md backdrop-blur-sm transition-all hover:scale-105"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: Images Gallery */}
        <div className="md:w-1/2 bg-neutral-100 flex flex-col justify-between p-4 sm:p-6">
          {/* Main Large Image */}
          <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-neutral-200">
            <img
              src={product.images[selectedImgIndex] || product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {product.isBestSeller && (
              <span className="absolute top-3 left-3 bg-neutral-900 text-white text-xs font-semibold px-2.5 py-1 rounded">
                Bestseller
              </span>
            )}
          </div>

          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex gap-3 mt-4 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImgIndex(idx)}
                  className={`w-16 h-20 rounded-lg overflow-hidden border-2 transition-all shrink-0 ${
                    selectedImgIndex === idx ? 'border-neutral-900 scale-105' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="thumbnail" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Specifications & Purchase actions */}
        <div className="md:w-1/2 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto max-h-[92vh]">
          <div>
            {/* Category and Rating */}
            <div className="flex items-center justify-between text-xs text-neutral-500 mb-2">
              <span className="font-semibold uppercase tracking-widest text-neutral-400">
                {product.category} Discipline
              </span>
              <div className="flex items-center gap-1.5">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="font-semibold text-neutral-900">{product.rating.toFixed(1)}</span>
                <span className="text-neutral-400">({product.reviewsCount} verified reviews)</span>
              </div>
            </div>

            {/* Title */}
            <h2 className="text-2xl font-serif font-bold text-neutral-900 tracking-tight">
              {product.name}
            </h2>

            {/* Price & Stock status */}
            <div className="flex items-center justify-between mt-3 pb-4 border-b border-neutral-100">
              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-bold text-neutral-900">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-sm text-neutral-400 line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
                {product.originalPrice && (
                  <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                    Save {formatPrice(product.originalPrice - product.price)}
                  </span>
                )}
              </div>

              {/* Stock status badge */}
              <div>
                {product.stock > 10 ? (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-medium">
                    <Check className="w-3 h-3" /> In Stock ({product.stock})
                  </span>
                ) : product.stock > 0 ? (
                  <span className="text-xs text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full font-medium">
                    Low Stock: {product.stock} left
                  </span>
                ) : (
                  <span className="text-xs text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full font-medium">
                    Sold Out
                  </span>
                )}
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-neutral-600 leading-relaxed mt-4">
              {product.description}
            </p>

            {/* Size Selector */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-800">
                  Select Size: <span className="font-normal text-neutral-500">{selectedSize}</span>
                </span>
                <button
                  onClick={() => setShowSizeGuide(!showSizeGuide)}
                  className="flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900 underline"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size Guide</span>
                </button>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`py-2 text-xs font-semibold rounded-lg border transition-all ${
                      selectedSize === size
                        ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm'
                        : 'border-neutral-200 text-neutral-700 hover:border-neutral-400 bg-white'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>

              {/* Size Guide Drawer/Table */}
              {showSizeGuide && (
                <div className="mt-3 p-3 bg-neutral-50 rounded-xl border border-neutral-200 text-xs animate-fadeIn">
                  <div className="font-semibold text-neutral-800 mb-1">Standard Menswear Fit Dimensions (Inches)</div>
                  <div className="grid grid-cols-4 gap-2 text-neutral-600 text-[11px] py-1 border-b border-neutral-200 font-medium">
                    <span>Size</span>
                    <span>Chest</span>
                    <span>Waist</span>
                    <span>Sleeve</span>
                  </div>
                  <div className="space-y-1 text-[11px] text-neutral-500 mt-1">
                    <div className="grid grid-cols-4 gap-2"><span>S</span><span>36-38</span><span>30-31</span><span>33.5</span></div>
                    <div className="grid grid-cols-4 gap-2"><span>M</span><span>39-41</span><span>32-34</span><span>34.5</span></div>
                    <div className="grid grid-cols-4 gap-2"><span>L</span><span>42-44</span><span>35-37</span><span>35.5</span></div>
                    <div className="grid grid-cols-4 gap-2"><span>XL</span><span>45-47</span><span>38-40</span><span>36.5</span></div>
                  </div>
                </div>
              )}
            </div>

            {/* Quantity Selector */}
            <div className="mt-5 flex items-center gap-4">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-800">
                Quantity:
              </span>
              <div className="flex items-center border border-neutral-200 rounded-lg overflow-hidden bg-white">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  className="px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:opacity-30"
                >
                  -
                </button>
                <span className="px-4 py-1.5 text-xs font-semibold text-neutral-900 min-w-[2.5rem] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock}
                  className="px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:opacity-30"
                >
                  +
                </button>
              </div>
            </div>

            {/* Interactive Tabs: Details / Materials / Reviews */}
            <div className="mt-6 border-t border-neutral-100 pt-4">
              <div className="flex border-b border-neutral-200 text-xs">
                <button
                  onClick={() => setActiveTab('details')}
                  className={`pb-2 px-3 font-semibold uppercase tracking-wider transition-colors ${
                    activeTab === 'details'
                      ? 'border-b-2 border-neutral-900 text-neutral-900'
                      : 'text-neutral-400 hover:text-neutral-700'
                  }`}
                >
                  Fit & Cut
                </button>
                <button
                  onClick={() => setActiveTab('materials')}
                  className={`pb-2 px-3 font-semibold uppercase tracking-wider transition-colors ${
                    activeTab === 'materials'
                      ? 'border-b-2 border-neutral-900 text-neutral-900'
                      : 'text-neutral-400 hover:text-neutral-700'
                  }`}
                >
                  Fabric & Care
                </button>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className={`pb-2 px-3 font-semibold uppercase tracking-wider transition-colors ${
                    activeTab === 'reviews'
                      ? 'border-b-2 border-neutral-900 text-neutral-900'
                      : 'text-neutral-400 hover:text-neutral-700'
                  }`}
                >
                  Reviews ({product.reviewsCount})
                </button>
              </div>

              <div className="py-3 text-xs text-neutral-600 leading-relaxed min-h-[60px]">
                {activeTab === 'details' && (
                  <div>
                    <p className="font-medium text-neutral-800">{product.fit}</p>
                    <p className="mt-1 text-neutral-500">
                      Engineered for timeless versatility across seasonal transitions. Designed with precision European tailoring standards.
                    </p>
                  </div>
                )}
                {activeTab === 'materials' && (
                  <div className="space-y-1.5">
                    <p><span className="font-semibold text-neutral-800">Composition:</span> {product.material}</p>
                    <p><span className="font-semibold text-neutral-800">Care:</span> {product.careInstructions}</p>
                  </div>
                )}
                {activeTab === 'reviews' && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="flex text-amber-400">
                        {'★'.repeat(5)}
                      </div>
                      <span className="font-semibold text-neutral-800">“Superb fabric quality”</span>
                      <span className="text-[10px] text-neutral-400">- Julian K. (Verified Buyer)</span>
                    </div>
                    <p className="text-neutral-500 text-[11px]">
                      The drape and stitching on this piece rival bespoke garments twice the price. Fit is impeccably true to size.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-6 border-t border-neutral-100 space-y-3">
            <div className="flex gap-3">
              {/* Add to Cart */}
              <button
                id="modal-add-to-cart-btn"
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className={`flex-1 py-3.5 px-6 rounded-full text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2 shadow-md transition-all ${
                  isOutOfStock
                    ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                    : 'bg-neutral-900 hover:bg-neutral-800 text-white active:scale-98'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{isOutOfStock ? 'Sold Out' : 'Add to Bag'}</span>
              </button>

              {/* Wishlist */}
              <button
                onClick={() => toggleWishlist(product.id)}
                className="p-3.5 rounded-full border border-neutral-200 hover:border-neutral-900 text-neutral-800 transition-colors"
                aria-label="Wishlist toggle"
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>

              {/* Share */}
              <button
                onClick={() => setShowSharePanel(!showSharePanel)}
                className={`p-3.5 rounded-full border transition-colors relative ${
                  showSharePanel 
                    ? 'border-neutral-900 bg-neutral-900 text-white' 
                    : 'border-neutral-200 hover:border-neutral-900 text-neutral-800'
                }`}
                aria-label="Share product"
                title="Share product with friends"
              >
                <Share2 className="w-4 h-4" />
                {isCopied && !showSharePanel && (
                  <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-2 py-0.5 rounded shadow whitespace-nowrap">
                    Link Copied!
                  </span>
                )}
              </button>
            </div>

            {/* Expandable Verified Public Share Panel */}
            {showSharePanel && (
              <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 text-xs space-y-2.5 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-stone-900 flex items-center gap-1.5">
                    <Share2 className="w-3.5 h-3.5 text-stone-700" />
                    Share Product with Friends
                  </span>
                  <span className="text-[10px] text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full font-medium">
                    Public • No login needed
                  </span>
                </div>

                <p className="text-[11px] text-stone-600 leading-relaxed">
                  Your friend will directly see <strong>{product.name}</strong> without Google login prompts or 403 access errors.
                </p>

                {/* URL display and copy button */}
                <div className="flex items-center gap-2 bg-white p-1.5 pl-2.5 rounded-lg border border-stone-200">
                  <span className="font-mono text-[10px] text-stone-700 truncate flex-1 select-all">
                    {productShareUrl}
                  </span>
                  <button
                    onClick={handleCopyLink}
                    className="flex items-center gap-1 bg-stone-900 text-white px-2.5 py-1.5 rounded text-[11px] font-medium hover:bg-stone-800 transition-colors shrink-0"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Share actions */}
                <div className="flex items-center gap-2 pt-1">
                  <a
                    href={getWhatsAppShareUrl(
                      `Check out the ${product.name} (${formatPrice(product.price)}) on Atelier Homme Menswear:`,
                      productShareUrl
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs transition-colors shadow-sm"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    Share on WhatsApp
                  </a>
                  <button
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({
                          title: product.name,
                          text: `Check out ${product.name} on Atelier Homme:`,
                          url: productShareUrl,
                        }).catch(() => {});
                      } else {
                        handleCopyLink();
                      }
                    }}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-stone-200 bg-white hover:bg-stone-100 text-stone-800 font-medium text-xs transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Share
                  </button>
                </div>
              </div>
            )}

            {/* Buy Now Direct Checkout */}
            {!isOutOfStock && (
              <button
                id="modal-buy-now-btn"
                onClick={handleBuyNow}
                className="w-full py-3 px-6 rounded-full text-xs font-semibold uppercase tracking-widest bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 transition-colors"
              >
                Instant Buy Now
              </button>
            )}

            {/* Guarantee markers */}
            <div className="flex items-center justify-between text-[11px] text-neutral-400 pt-2">
              <span className="flex items-center gap-1">
                <Truck className="w-3.5 h-3.5" /> Complimentary Delivery
              </span>
              <span className="flex items-center gap-1">
                <RefreshCw className="w-3.5 h-3.5" /> 30-Day Returns
              </span>
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Authentic Guarantee
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
