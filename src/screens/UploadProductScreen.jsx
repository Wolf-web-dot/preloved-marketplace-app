import React, { useRef, useState } from 'react';
import { ArrowLeft, Camera, Handshake, Tag, ArrowRight, CheckCircle2 } from 'lucide-react';
import ProductImage from '../components/ProductImage';
import { compressImageToBase64 } from '../utils/imageCompress';
import { formatRupiah, parseCurrencyInput } from '../utils/format';

const SAMPLE_PRESETS = [
  { id: 'sofa', label: 'Sofa' },
  { id: 'kursi_orange', label: 'Kursi' },
  { id: 'monitor', label: 'Monitor' },
];

const CATEGORIES = ['Perabot', 'Elektronik', 'Dapur', 'Lainnya'];

export default function UploadProductScreen({ initialDraft, onBack, onNext }) {
  const [imageBase64, setImageBase64] = useState(initialDraft?.imageBase64 || '');
  const [imagePreset, setImagePreset] = useState(initialDraft?.imagePreset || 'sofa');
  const [imageSizeKb, setImageSizeKb] = useState(0);
  const [title, setTitle] = useState(initialDraft?.title || '');
  const [category, setCategory] = useState(initialDraft?.category || 'Perabot');
  const [price, setPrice] = useState(initialDraft?.price || 0);
  const [pricingMode, setPricingMode] = useState(initialDraft?.pricingMode || 'offer');
  const [minAutoAcceptPrice, setMinAutoAcceptPrice] = useState(
    initialDraft?.minAutoAcceptPrice || 0
  );
  const [allowManualNegotiation, setAllowManualNegotiation] = useState(
    initialDraft?.allowManualNegotiation ?? true
  );
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setCompressing(true);
    try {
      const b64 = await compressImageToBase64(file, {
        maxWidth: 720,
        quality: 0.65,
        maxBytes: 195 * 1024,
      });
      setImageBase64(b64);
      setImagePreset(null);
      setImageSizeKb(Math.round((b64.length * 0.75) / 1024));
    } catch (err) {
      setError(err?.message || 'Gagal mengompres foto barang.');
    } finally {
      setCompressing(false);
    }
  }

  function handleSelectPreset(presetId) {
    setImageBase64('');
    setImageSizeKb(0);
    setImagePreset(presetId);
  }

  function handleContinue() {
    setError('');
    if (!title.trim()) {
      setError('Nama barang wajib diisi.');
      return;
    }
    if (price <= 0) {
      setError('Masukkan harga barang yang valid.');
      return;
    }
    if (pricingMode === 'offer' && minAutoAcceptPrice > price) {
      setError('Harga minimum Auto-Accept tidak boleh melebihi harga jual.');
      return;
    }

    onNext({
      ...initialDraft,
      imageBase64,
      imagePreset,
      title: title.trim(),
      category,
      price,
      pricingMode,
      minAutoAcceptPrice: pricingMode === 'offer' ? minAutoAcceptPrice : null,
      allowManualNegotiation,
    });
  }

  return (
    <div className="min-h-screen bg-white flex flex-col pb-10">
      <header className="bg-[#14284B] text-white px-4 py-4 safe-top sticky top-0 z-20">
        <div className="max-w-md mx-auto flex items-center gap-3">
          <button type="button" onClick={onBack} className="p-1 -ml-1">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[17px] font-extrabold">Unggah Barang</h1>
        </div>
      </header>

      <main className="px-5 pt-5 max-w-md mx-auto w-full space-y-4">
        {/* Photo Upload Area matching Penjual · Unggah barang.png */}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="w-full h-44 rounded-2xl border-2 border-dashed border-slate-300 hover:border-[#14284B] flex flex-col items-center justify-center overflow-hidden relative transition bg-slate-50/40"
        >
          {imageBase64 ? (
            <>
              <img
                src={imageBase64}
                alt="Preview"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-black/70 text-white text-[11px] font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#8BC34A]" />
                Terkompresi {imageSizeKb > 0 ? `${imageSizeKb} KB` : '< 200 KB'}
              </span>
            </>
          ) : (
            <div className="text-center px-4">
              <Camera className="w-9 h-9 text-[#14284B] mx-auto" />
              <div className="text-[14.5px] font-extrabold text-[#14284B] mt-2">
                {compressing ? 'Mengompres foto...' : 'Ambil / pilih Foto [+]'}
              </div>
              <div className="text-[12px] text-slate-400 mt-0.5">
                JPG / PNG dari galeri
              </div>
            </div>
          )}
        </button>

        {/* Sample Photos */}
        <div>
          <p className="text-[12.5px] text-slate-500 mb-2">Atau pakai foto sampel:</p>
          <div className="grid grid-cols-3 gap-2.5">
            {SAMPLE_PRESETS.map((sample) => {
              const selected = !imageBase64 && imagePreset === sample.id;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleSelectPreset(sample.id)}
                  className="text-center group"
                >
                  <div
                    className={`rounded-xl overflow-hidden border-2 transition ${
                      selected ? 'border-[#14284B] ring-2 ring-[#14284B]/20' : 'border-transparent'
                    }`}
                  >
                    <ProductImage
                      imagePreset={sample.id}
                      alt={sample.label}
                      className="w-full h-20"
                      rounded="rounded-none"
                    />
                  </div>
                  <div className="text-[12px] font-bold text-[#14284B] mt-1">
                    {sample.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Nama barang */}
        <div>
          <label className="block text-[13px] font-bold text-[#14284B] mb-1.5">
            Nama barang
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Sofa Minimalis 2 Seater"
            className="w-full px-4 py-3 rounded-xl border border-slate-300 text-[14px] text-[#14284B] placeholder:text-slate-400 focus:outline-none focus:border-[#14284B]"
          />
        </div>

        {/* Kategori */}
        <div>
          <label className="block text-[13px] font-bold text-[#14284B] mb-1.5">
            Kategori
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-300 text-[14px] text-[#14284B] bg-white focus:outline-none focus:border-[#14284B]"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Harga */}
        <div>
          <label className="block text-[13px] font-bold text-[#14284B] mb-1.5">
            Harga
          </label>
          <input
            type="text"
            inputMode="numeric"
            value={price > 0 ? formatRupiah(price) : ''}
            onChange={(e) => setPrice(parseCurrencyInput(e.target.value))}
            placeholder="Rp 0"
            className="w-full px-4 py-3 rounded-xl border border-slate-300 text-[14.5px] font-bold text-[#14284B] placeholder:text-slate-400 focus:outline-none focus:border-[#14284B]"
          />
        </div>

        {/* Mekanisme harga */}
        <div>
          <label className="block text-[13px] font-bold text-[#14284B] mb-2">
            Mekanisme harga
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPricingMode('offer')}
              className={`p-3.5 rounded-2xl border-2 text-center transition ${
                pricingMode === 'offer'
                  ? 'border-[#14284B] bg-slate-50'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <Handshake className="w-5 h-5 text-[#14284B] mx-auto" />
              <div className="text-[14px] font-extrabold text-[#14284B] mt-1">
                Offer
              </div>
              <div className="text-[11.5px] text-slate-500 mt-0.5">
                Pembeli bisa menawar
              </div>
            </button>

            <button
              type="button"
              onClick={() => setPricingMode('fixed')}
              className={`p-3.5 rounded-2xl border-2 text-center transition ${
                pricingMode === 'fixed'
                  ? 'border-[#14284B] bg-slate-50'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <Tag className="w-5 h-5 text-[#14284B] mx-auto" />
              <div className="text-[14px] font-extrabold text-[#14284B] mt-1">
                Fixed price
              </div>
              <div className="text-[11.5px] text-slate-500 mt-0.5">
                Harga pas
              </div>
            </button>
          </div>
        </div>

        {/* Auto-Accept Minimum Price when Offer mode is active */}
        {pricingMode === 'offer' && (
          <div className="rounded-2xl bg-[#F1F8E9] border border-[#689F38]/30 p-3.5 space-y-2.5">
            <div>
              <label className="block text-[12.5px] font-bold text-[#14284B] mb-1">
                Batas Harga Auto-Accept (Opsional)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={minAutoAcceptPrice > 0 ? formatRupiah(minAutoAcceptPrice) : ''}
                onChange={(e) =>
                  setMinAutoAcceptPrice(parseCurrencyInput(e.target.value))
                }
                placeholder="Contoh: Rp 1.000.000"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-[13.5px] font-bold text-[#14284B] placeholder:text-slate-400 focus:outline-none focus:border-[#14284B]"
              />
              <p className="text-[11px] text-slate-600 mt-1">
                Tawaran &ge; batas ini langsung diterima otomatis di sisi klien.
              </p>
            </div>

            <label className="flex items-center gap-2 text-[12px] text-[#14284B] font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={allowManualNegotiation}
                onChange={(e) => setAllowManualNegotiation(e.target.checked)}
                className="accent-[#14284B] w-4 h-4 rounded"
              />
              <span>Izinkan nego manual jika tawaran di bawah batas auto-accept</span>
            </label>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-[12.5px] text-red-700 font-medium">
            {error}
          </div>
        )}

        <button
          type="button"
          disabled={compressing}
          onClick={handleContinue}
          className="w-full py-3.5 rounded-xl bg-[#14284B] hover:bg-[#0E1D38] text-white font-bold text-[15px] shadow-sm flex items-center justify-center gap-2 active:scale-[0.99] transition disabled:opacity-60"
        >
          <ArrowRight className="w-4 h-4" />
          Lanjut ke Pengaturan Jual
        </button>
      </main>
    </div>
  );
}
