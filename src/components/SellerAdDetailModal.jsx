import React from 'react';
import { X, Zap, Truck, Store } from 'lucide-react';
import ProductImage from './ProductImage';
import { formatRupiah, formatDistance } from '../utils/format';

export default function SellerAdDetailModal({ product, distanceKm = 0.5, onClose }) {
  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl">
        {/* Top Hero Image matching Penjual · Detail iklan.png */}
        <div className="relative">
          <ProductImage
            imageBase64={product.imageBase64}
            imageUrl={product.imageUrl}
            imagePreset={product.imagePreset}
            alt={product.title}
            className="w-full h-56"
            rounded="rounded-none"
          />

          {product.isUrgent && (
            <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F57C00] text-white text-[12px] font-bold shadow">
              urgent
              <Zap className="w-3 h-3 fill-yellow-300 text-yellow-300" />
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white text-[#14284B] flex items-center justify-center shadow"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Details */}
        <div className="p-5">
          <div className="text-[12.5px] text-slate-500 font-medium">
            {product.category} · {formatDistance(distanceKm)}
          </div>

          <h2 className="text-[19px] font-extrabold text-[#14284B] mt-1 leading-snug">
            {product.title}
          </h2>

          <div className="mt-1.5 flex items-baseline gap-2.5 flex-wrap">
            <span className="text-[22px] font-extrabold text-[#F57C00]">
              {formatRupiah(product.price)}
            </span>
            <span className="text-[13px] text-slate-500 font-medium">
              {product.pricingMode === 'fixed' ? '(harga pas)' : '(bisa nego)'}
            </span>
          </div>

          <p className="text-[13px] text-slate-600 mt-3 leading-relaxed">
            {product.description}
          </p>

          <div className="mt-4 space-y-2 text-[13px] text-[#14284B] font-medium">
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-[#14284B]" />
              <span>{product.shippingOptions?.join(', ') || 'COD / self pickup'}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Store className="w-4 h-4 text-[#14284B]" />
              <span>{product.sellerName}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-5 w-full py-3.5 rounded-xl bg-[#14284B] hover:bg-[#0E1D38] text-white font-bold text-[14.5px] transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
