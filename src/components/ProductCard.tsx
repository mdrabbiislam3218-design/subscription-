import React from 'react';
import { Product } from '../types';
import { Star, ShoppingBag, Zap } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onViewDetails: (product: Product) => void;
  onWhatsAppOrder: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onBuyNow,
  onViewDetails,
  onWhatsAppOrder
}) => {
  const discountPercent = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between relative group">
      
      {/* Clickable Image & Details Wrapper */}
      <div 
        onClick={() => onViewDetails(product)}
        className="cursor-pointer flex flex-col flex-1"
      >
        {/* Product Image Box with Badges */}
        <div className="relative aspect-square bg-slate-50 dark:bg-slate-800 overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            referrerPolicy="no-referrer"
          />

          {/* Top-Left Featured / Badge */}
          <div className="absolute top-2 left-2 bg-slate-900/80 backdrop-blur-md text-white text-[9px] font-semibold px-1.5 py-0.5 rounded shadow-xs">
            {product.badge || 'Featured'}
          </div>

          {/* Top-Right Discount Badge */}
          {discountPercent > 0 && (
            <div className="absolute top-2 right-2 bg-red-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow-xs">
              -{discountPercent}%
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
          <div className="space-y-1">
            {/* Category & Rating */}
            <div className="flex items-center justify-between text-[9px] text-slate-400 font-medium tracking-tight uppercase">
              <span className="truncate max-w-[90px]">{product.category}</span>
              <div className="flex items-center gap-0.5 text-amber-500 font-semibold shrink-0">
                <Star className="w-2.5 h-2.5 fill-current" />
                <span>{product.rating}</span>
                <span className="text-slate-400 font-normal">({product.reviewsCount})</span>
              </div>
            </div>

            {/* Title */}
            <h3 className="font-bold text-slate-900 dark:text-white text-xs line-clamp-2 leading-tight group-hover:text-blue-600 transition-colors">
              {product.name}
            </h3>

            {/* Instant delivery indicator */}
            <div className="flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium pt-0.5">
              <Zap className="w-2.5 h-2.5 fill-current shrink-0" />
              <span>{product.deliveryType}</span>
            </div>
          </div>

          {/* B2B Price & Pricing Section */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-end justify-between">
            <div>
              <div className="text-[8px] font-bold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase">
                B2B PRICE
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-sm font-extrabold text-blue-600 dark:text-blue-400">
                  ৳{product.price.toLocaleString()}
                </span>
                {product.originalPrice > product.price && (
                  <span className="text-[10px] text-slate-400 line-through font-medium">
                    ৳{product.originalPrice.toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Circular Blue Add-To-Cart Button */}
      <div className="absolute bottom-2 right-2 z-10">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddToCart(product);
          }}
          className="w-7 h-7 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-md flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
          aria-label="Add to cart"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
        </button>
      </div>

    </div>
  );
};
