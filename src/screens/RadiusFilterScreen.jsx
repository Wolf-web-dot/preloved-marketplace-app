import React, { useMemo, useState } from 'react';
import { ArrowLeft, MapPin, Zap } from 'lucide-react';
import ProductImage from '../components/ProductImage';
import { formatRupiah, formatDistance } from '../utils/format';
import { calculateDistanceKm } from '../utils/location';

const QUICK_OPTIONS = [
  { label: '2 km', value: 2 },
  { label: '5 km', value: 5 },
  { label: '10 km', value: 10 },
  { label: '25 km', value: 25 },
  { label: 'Semua', value: null },
];

export default function RadiusFilterScreen({
  user,
  products,
  initialRadiusKm,
  onBack,
  onApply,
  onSelectProduct,
}) {
  const [selectedRadius, setSelectedRadius] = useState(initialRadiusKm);

  const sliderVal = selectedRadius == null ? 30 : Math.min(30, Math.max(1, selectedRadius));
  const label = selectedRadius == null ? 'Semua' : `${selectedRadius} km`;

  const previewProducts = useMemo(() => {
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
      .filter((p) => selectedRadius == null || p.distanceKm <= selectedRadius)
      .sort((a, b) => {
        if (a.isUrgent !== b.isUrgent) return a.isUrgent ? -1 : 1;
        return a.distanceKm - b.distanceKm;
      });
  }, [products, user.latitude, user.longitude, selectedRadius]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Header */}
      <header className="bg-[#14284B] text-white px-4 py-4 safe-top sticky top-0 z-20">
        <div className="max-w-md mx-auto flex items-center gap-3">
          <button type="button" onClick={onBack} className="p-1 -ml-1">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[17px] font-extrabold">Filter Radius</h1>
        </div>
      </header>

      {/* Slider & Pills Card */}
      <div className="bg-white border-b border-slate-200 px-5 pt-5 pb-5">
        <div className="max-w-md mx-auto">
          <div className="text-center text-[15px] text-slate-600">
            Filter Radius:{' '}
            <span className="text-[20px] font-extrabold text-[#14284B]">{label}</span>
          </div>

          <div className="mt-4">
            <input
              type="range"
              min={1}
              max={30}
              value={sliderVal}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSelectedRadius(v >= 30 ? null : v);
              }}
              className="radius-slider"
            />
            <div className="flex justify-between text-[11.5px] text-slate-400 mt-1.5">
              <span>1 km</span>
              <span>30 km</span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-1.5 flex-wrap">
            {QUICK_OPTIONS.map((opt) => {
              const active = selectedRadius === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setSelectedRadius(opt.value)}
                  className={`px-3.5 py-2 rounded-full text-[12.5px] font-bold border transition ${
                    active
                      ? 'bg-[#14284B] text-white border-[#14284B]'
                      : 'bg-white text-[#14284B] border-slate-200 hover:border-[#14284B]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Preview Grid */}
      <main className="px-4 pt-4 pb-24 max-w-md mx-auto w-full flex-1">
        <p className="text-[13px] text-slate-500 mb-3">
          {previewProducts.length} barang dalam radius {label}
        </p>

        <div className="grid grid-cols-2 gap-3.5">
          {previewProducts.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => onSelectProduct(product)}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden text-left flex flex-col"
            >
              <div className="relative w-full">
                <ProductImage
                  imageBase64={product.imageBase64}
                  imageUrl={product.imageUrl}
                  imagePreset={product.imagePreset}
                  alt={product.title}
                  className="w-full h-32"
                  rounded="rounded-none"
                />
                {product.isUrgent && (
                  <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F57C00] text-white text-[10.5px] font-bold">
                    urgent
                    <Zap className="w-2.5 h-2.5 fill-yellow-300 text-yellow-300" />
                  </span>
                )}
              </div>
              <div className="p-2.5">
                <h3 className="text-[13px] font-bold text-[#14284B] line-clamp-1">
                  {product.title}
                </h3>
                <div className="text-[13.5px] font-extrabold text-[#14284B] mt-1">
                  {formatRupiah(product.price)}
                </div>
                <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  <span>{formatDistance(product.distanceKm)}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </main>

      {/* Fixed bottom Terapkan button */}
      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 px-4 py-3 safe-bottom z-20">
        <div className="max-w-md mx-auto">
          <button
            type="button"
            onClick={() => onApply(selectedRadius)}
            className="w-full py-3.5 rounded-xl bg-[#14284B] hover:bg-[#0E1D38] text-white font-bold text-[15px] shadow-sm active:scale-[0.99] transition"
          >
            Terapkan
          </button>
        </div>
      </div>
    </div>
  );
}
