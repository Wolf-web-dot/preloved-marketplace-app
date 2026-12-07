import React from 'react';
import {
  ArrowLeft,
  Share2,
  ShoppingCart,
  MapPin,
  Zap,
  Check,
  Store,
  Handshake,
  MessageCircle,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import ProductImage from '../components/ProductImage';
import { formatRupiah, formatDistance } from '../utils/format';
import { calculateDistanceKm } from '../utils/location';

export default function ProductDetailScreen({
  product,
  user,
  acceptedOffer,
  onBack,
  onBuyNow,
  onOpenOffer,
  onOpenChat,
  onOpenOrders,
}) {
  const distanceKm = calculateDistanceKm(
    user.latitude,
    user.longitude,
    product.latitude,
    product.longitude
  );

  const canOffer = product.pricingMode !== 'fixed';
  const effectivePrice = acceptedOffer?.offerPrice ?? product.price;

  function handleShare() {
    const shareText = `${product.title} - ${formatRupiah(product.price)} di Preloved Hub (${product.areaName})`;
    if (navigator.share) {
      navigator.share({ title: product.title, text: shareText }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText).catch(() => {});
      alert('Info produk disalin ke clipboard.');
    }
  }

  return (
    <div className="min-h-screen bg-white flex flex-col pb-36">
      {/* Top Bar */}
      <div className="h-1 bg-[#F57C00] w-full safe-top" />
      <header className="bg-white px-4 py-3 flex items-center justify-between sticky top-0 z-20 border-b border-slate-100 max-w-md mx-auto w-full">
        <button type="button" onClick={onBack} className="p-1.5 -ml-1.5 text-[#14284B]">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3 text-[#14284B]">
          <button type="button" onClick={handleShare} className="p-1.5">
            <Share2 className="w-5 h-5" />
          </button>
          <button type="button" onClick={onOpenOrders} className="p-1.5">
            <ShoppingCart className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="max-w-md mx-auto w-full flex-1">
        {/* Hero Image */}
        <ProductImage
          imageBase64={product.imageBase64}
          imageUrl={product.imageUrl}
          imagePreset={product.imagePreset}
          alt={product.title}
          className="w-full h-72"
          rounded="rounded-none"
        />

        {/* Body */}
        <div className="px-5 pt-4 pb-6">
          {/* Pills */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 text-[#14284B] text-[12px] font-bold">
              <MapPin className="w-3.5 h-3.5" />
              {formatDistance(distanceKm)}
            </span>

            {product.isUrgent && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F57C00] text-white text-[12px] font-bold">
                urgent
                <Zap className="w-3 h-3 fill-yellow-300 text-yellow-300" />
              </span>
            )}

            <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-[12px] font-semibold">
              {product.category}
            </span>
          </div>

          {/* Title & Price */}
          <h1 className="text-[22px] font-extrabold text-[#14284B] mt-3 leading-snug">
            {product.title}
          </h1>

          <div className="mt-1.5 flex items-baseline gap-2.5">
            <span className="text-[24px] font-extrabold text-[#F57C00]">
              {formatRupiah(effectivePrice)}
            </span>
            {acceptedOffer && (
              <span className="text-[13px] text-slate-400 line-through">
                {formatRupiah(product.price)}
              </span>
            )}
          </div>

          {acceptedOffer ? (
            <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F1F8E9] text-[#689F38] text-[12.5px] font-bold">
              <Check className="w-4 h-4" />
              Tawaran disetujui! Harga spesial siap Checkout
            </div>
          ) : canOffer ? (
            <div className="mt-1 flex items-center gap-1 text-[#689F38] text-[13px] font-bold">
              <Check className="w-4 h-4" />
              Bisa nego / offer
            </div>
          ) : (
            <div className="mt-1 text-slate-500 text-[13px] font-semibold">
              Harga pas (Fixed price)
            </div>
          )}

          {/* Description */}
          <div className="mt-5">
            <h2 className="text-[14px] font-extrabold text-[#14284B]">Deskripsi</h2>
            <p className="text-[13.5px] text-slate-600 mt-1.5 leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>

          {/* Seller Card */}
          <div className="mt-5 rounded-2xl bg-slate-50 border border-slate-100 p-3.5 flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-slate-200/80 flex items-center justify-center shrink-0">
              <Store className="w-5 h-5 text-[#14284B]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[11.5px] text-slate-500">Dijual oleh</div>
              <div className="text-[14.5px] font-extrabold text-[#14284B] truncate">
                {product.sellerName}
              </div>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                {product.sellerVerified && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#689F38]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Terverifikasi KTP
                  </span>
                )}
                <span className="text-[11px] text-slate-400">{product.areaName}</span>
              </div>
            </div>
          </div>

          {/* Shipping Options */}
          <div className="mt-5">
            <h2 className="text-[14px] font-extrabold text-[#14284B] mb-2">
              Opsi pengiriman
            </h2>
            <div className="flex flex-wrap gap-2">
              {product.shippingOptions.map((opt) => (
                <span
                  key={opt}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 bg-white text-[12.5px] font-semibold text-[#14284B]"
                >
                  {opt.toLowerCase().includes('kurir') ? (
                    <Truck className="w-3.5 h-3.5 text-[#14284B]" />
                  ) : (
                    <Handshake className="w-3.5 h-3.5 text-[#14284B]" />
                  )}
                  {opt}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Bar matching Pembeli · Detail produk.png */}
      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 px-4 pt-3 pb-4 safe-bottom z-20">
        <div className="max-w-md mx-auto space-y-2.5">
          <button
            type="button"
            onClick={() => onBuyNow(effectivePrice, acceptedOffer?.quantity || 1)}
            className="w-full py-3.5 rounded-xl bg-[#14284B] hover:bg-[#0E1D38] text-white font-bold text-[15px] shadow-sm active:scale-[0.99] transition"
          >
            {acceptedOffer
              ? `Checkout (${formatRupiah(effectivePrice)})`
              : 'Beli sekarang'}
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={!canOffer}
              onClick={onOpenOffer}
              className="py-3 rounded-xl border-2 border-[#14284B] text-[#14284B] font-bold text-[13.5px] flex items-center justify-center gap-1.5 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <Handshake className="w-4 h-4" />
              Nego / Offer
            </button>

            <button
              type="button"
              onClick={onOpenChat}
              className="py-3 rounded-xl border-2 border-[#14284B] text-[#14284B] font-bold text-[13.5px] flex items-center justify-center gap-1.5 hover:bg-slate-50 transition"
            >
              <MessageCircle className="w-4 h-4" />
              Chat Penjual
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
