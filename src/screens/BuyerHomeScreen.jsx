import React, { useMemo, useState } from 'react';
import { Search, User, MapPin, ChevronDown, Zap, Package, MessageCircle } from 'lucide-react';
import ProductImage from '../components/ProductImage';
import { formatRupiah, formatDistance } from '../utils/format';
import { calculateDistanceKm } from '../utils/location';

export default function BuyerHomeScreen({
  user,
  products,
  radiusKm,
  ordersCount,
  chatsCount,
  onOpenRadiusFilter,
  onOpenAccount,
  onSelectProduct,
  onOpenOrders,
  onOpenChats,
}) {
  const [search, setSearch] = useState('');

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return products
      .filter((p) => p.status === 'active')
      .map((p) => ({
        ...p,
        distanceKm: calculateDistanceKm(
          user.latitude,
          user.longitude,
          p.latitude,
          p.longitude
        ),
      }))
      .filter((p) => {
        const matchesRadius = radiusKm == null || p.distanceKm <= radiusKm;
        const matchesSearch =
          !keyword ||
          p.title.toLowerCase().includes(keyword) ||
          p.category.toLowerCase().includes(keyword) ||
          p.description.toLowerCase().includes(keyword);
        return matchesRadius && matchesSearch;
      })
      .sort((a, b) => {
        if (a.isUrgent !== b.isUrgent) return a.isUrgent ? -1 : 1;
        return a.distanceKm - b.distanceKm;
      });
  }, [products, user.latitude, user.longitude, radiusKm, search]);

  const radiusLabel = radiusKm == null ? 'Semua' : `${radiusKm} km`;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col pb-20">
      {/* Top Navy Header matching Pembeli · Produk.png */}
      <header className="bg-[#14284B] px-4 pt-4 pb-5 safe-top sticky top-0 z-20 shadow-sm">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white p-1 flex items-center justify-center shadow-sm">
                <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
              </div>
              <span className="text-[19px] font-extrabold text-white tracking-tight">
                Preloved Hub
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenChats}
                aria-label="Chat"
                className="relative w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition"
              >
                <MessageCircle className="w-4 h-4" />
                {chatsCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#F57C00] text-white text-[10px] font-bold flex items-center justify-center">
                    {chatsCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenOrders}
                aria-label="Pesanan"
                className="relative w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition"
              >
                <Package className="w-4 h-4" />
                {ordersCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#689F38] text-white text-[10px] font-bold flex items-center justify-center">
                    {ordersCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenAccount}
                aria-label="Akun"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition"
              >
                <User className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari perabot, elektronik..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white text-[14px] text-[#14284B] placeholder:text-slate-400 focus:outline-none shadow-sm"
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 pt-4 max-w-md mx-auto w-full flex-1">
        {/* Filter Radius Dropdown Card */}
        <button
          type="button"
          onClick={onOpenRadiusFilter}
          className="w-full bg-white rounded-2xl px-4 py-3.5 border border-slate-200 shadow-sm flex items-center justify-between active:scale-[0.99] transition"
        >
          <div className="flex items-center gap-2.5">
            <MapPin className="w-4 h-4 text-[#14284B]" />
            <span className="text-[14px] font-bold text-[#14284B]">
              Filter Radius: {radiusLabel}
            </span>
          </div>
          <ChevronDown className="w-4 h-4 text-slate-500" />
        </button>

        {/* Section Header */}
        <div className="flex items-center justify-between mt-5 mb-3">
          <h2 className="text-[15.5px] font-extrabold text-[#14284B]">Produk / Iklan</h2>
          <span className="text-[12.5px] text-slate-500 font-medium">
            {filteredProducts.length} barang ditemukan
          </span>
        </div>

        {/* 2-Column Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center mt-2">
            <p className="text-[14px] font-bold text-[#14284B]">Belum ada barang ditemukan</p>
            <p className="text-[12.5px] text-slate-500 mt-1">
              Coba perluas filter radius atau ubah kata kunci pencarian.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5">
            {filteredProducts.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => onSelectProduct(product)}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden text-left hover:shadow-md active:scale-[0.98] transition flex flex-col"
              >
                <div className="relative w-full">
                  <ProductImage
                    imageBase64={product.imageBase64}
                    imageUrl={product.imageUrl}
                    imagePreset={product.imagePreset}
                    alt={product.title}
                    className="w-full h-36"
                    rounded="rounded-none"
                  />
                  {product.isUrgent && (
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F57C00] text-white text-[11px] font-bold shadow-sm">
                      urgent
                      <Zap className="w-3 h-3 fill-yellow-300 text-yellow-300" />
                    </span>
                  )}
                </div>

                <div className="p-3 flex-1 flex flex-col justify-between">
                  <h3 className="text-[13.5px] font-bold text-[#14284B] line-clamp-2 leading-snug">
                    {product.title}
                  </h3>
                  <div className="mt-2">
                    <div className="text-[14px] font-extrabold text-[#14284B]">
                      {formatRupiah(product.price)}
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-[11.5px] text-slate-500">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>{formatDistance(product.distanceKm)}</span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
