import React from 'react';
import { Check, Zap } from 'lucide-react';
import ProductImage from '../components/ProductImage';
import { formatRupiah } from '../utils/format';

export default function UploadSuccessScreen({
  product,
  onViewAd,
  onBackHome,
}) {
  if (!product) return null;

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="h-1.5 bg-[#F57C00] w-full safe-top" />

      <div className="flex-1 px-6 pt-12 pb-10 max-w-md mx-auto w-full flex flex-col items-center">
        {/* Green Checkmark matching Penjual · Unggah berhasil.png */}
        <div className="w-20 h-20 rounded-full bg-[#E8F5E9] flex items-center justify-center">
          <div className="w-14 h-14 rounded-full bg-[#2E7D32] flex items-center justify-center text-white">
            <Check className="w-7 h-7 stroke-[3]" />
          </div>
        </div>

        <h1 className="text-[22px] font-extrabold text-[#14284B] mt-5 text-center">
          Unggah barang berhasil!
        </h1>

        {/* Summary Card */}
        <div className="mt-6 w-full rounded-2xl bg-[#FFFBEB] border border-[#FCD34D] p-4">
          <div className="flex items-center gap-3">
            <ProductImage
              imageBase64={product.imageBase64}
              imageUrl={product.imageUrl}
              imagePreset={product.imagePreset}
              alt={product.title}
              className="w-14 h-14 shrink-0"
              rounded="rounded-xl"
            />
            <div className="text-[15px] font-extrabold text-[#14284B] leading-snug">
              {product.title}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {product.isUrgent && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F57C00] text-white text-[11px] font-bold">
                urgent
                <Zap className="w-3 h-3 fill-yellow-300 text-yellow-300" />
              </span>
            )}
            <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#FCD34D] text-[#14284B] text-[11px] font-bold">
              {product.shippingOptions?.[0] || 'COD / self pickup'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#FCD34D] text-[#14284B] text-[11px] font-bold">
              {product.pricingMode === 'fixed' ? 'Fixed price' : 'Offer'}
            </span>
          </div>

          <div className="mt-3">
            <div className="text-[11.5px] text-slate-500">Harga</div>
            <div className="text-[20px] font-extrabold text-[#14284B]">
              {formatRupiah(product.price)}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 w-full space-y-3">
          <button
            type="button"
            onClick={onViewAd}
            className="w-full py-3.5 rounded-xl bg-[#14284B] hover:bg-[#0E1D38] text-white font-bold text-[15px] shadow-sm transition"
          >
            Lihat iklan saya
          </button>

          <button
            type="button"
            onClick={onBackHome}
            className="w-full py-3.5 rounded-xl border-2 border-[#14284B] text-[#14284B] font-bold text-[15px] hover:bg-slate-50 transition"
          >
            Kembali ke beranda
          </button>
        </div>
      </div>
    </div>
  );
}
