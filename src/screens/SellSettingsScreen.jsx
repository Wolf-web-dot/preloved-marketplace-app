import React, { useState } from 'react';
import { ArrowLeft, Zap, Rocket, Loader2 } from 'lucide-react';
import { createProduct } from '../firebase/services';

export default function SellSettingsScreen({ draft, user, onBack, onPublished }) {
  const [description, setDescription] = useState(draft?.description || '');
  const [isUrgent, setIsUrgent] = useState(Boolean(draft?.isUrgent));
  const [codEnabled, setCodEnabled] = useState(true);
  const [courierEnabled, setCourierEnabled] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState('');

  async function handlePublish() {
    setError('');
    const shippingOptions = [];
    if (codEnabled) shippingOptions.push('Ambil sendiri / COD');
    if (courierEnabled) shippingOptions.push('Kirim kurir (barang kecil)');

    if (shippingOptions.length === 0) {
      setError('Pilih minimal satu opsi pengiriman.');
      return;
    }

    setPublishing(true);
    try {
      const created = await createProduct(
        {
          ...draft,
          description:
            description.trim() ||
            `${draft.title}, kondisi terawat siap pakai. Hubungi via chat untuk detail lebih lanjut.`,
          isUrgent,
          shippingOptions,
        },
        user
      );
      onPublished(created);
    } catch (err) {
      setError(err?.message || 'Gagal mengunggah barang ke Firestore.');
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="bg-[#14284B] text-white px-4 py-4 safe-top sticky top-0 z-20">
        <div className="max-w-md mx-auto flex items-center gap-3">
          <button type="button" onClick={onBack} className="p-1 -ml-1">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[17px] font-extrabold">Pengaturan Jual</h1>
        </div>
      </header>

      <main className="px-5 pt-5 pb-10 max-w-md mx-auto w-full space-y-5">
        {/* Deskripsi barang */}
        <div>
          <label className="block text-[13.5px] font-bold text-[#14284B] mb-1.5">
            Deskripsi barang
          </label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ceritakan kondisi, ukuran, alasan dijual..."
            className="w-full px-4 py-3 rounded-2xl border border-slate-300 text-[14px] text-[#14284B] placeholder:text-slate-400 focus:outline-none focus:border-[#14284B] resize-none"
          />
        </div>

        {/* Urgent Move-Out Boost Toggle Card matching Penjual · Pengaturan jual.png */}
        <div className="rounded-2xl bg-[#FFFBEB] border border-[#FCD34D] p-4 flex items-center justify-between gap-3">
          <div className="flex-1">
            <div className="text-[14px] font-extrabold text-[#14284B] flex items-center gap-1">
              <span>Aktifkan urgent move out boost</span>
              <Zap className="w-4 h-4 fill-[#F57C00] text-[#F57C00]" />
            </div>
            <p className="text-[12px] text-slate-600 mt-1 leading-snug">
              Iklanmu akan diprioritaskan dan tampil lebih atas untuk pembeli di sekitarmu.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={isUrgent}
            onClick={() => setIsUrgent((v) => !v)}
            className={`w-12 h-7 rounded-full transition-colors p-0.5 shrink-0 ${
              isUrgent ? 'bg-[#F57C00]' : 'bg-slate-300'
            }`}
          >
            <div
              className={`w-6 h-6 rounded-full bg-white shadow transition-transform ${
                isUrgent ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Opsi Pengiriman */}
        <div>
          <label className="block text-[13.5px] font-bold text-[#14284B] mb-2">
            Opsi Pengiriman
          </label>
          <div className="space-y-2.5">
            <label className="flex items-center gap-3 px-4 py-3.5 rounded-2xl border border-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={codEnabled}
                onChange={(e) => setCodEnabled(e.target.checked)}
                className="accent-[#14284B] w-4 h-4 rounded"
              />
              <span className="text-[14px] font-medium text-[#14284B]">
                Ambil sendiri / self pick up / COD
              </span>
            </label>

            <label className="flex items-center gap-3 px-4 py-3.5 rounded-2xl border border-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={courierEnabled}
                onChange={(e) => setCourierEnabled(e.target.checked)}
                className="accent-[#14284B] w-4 h-4 rounded"
              />
              <span className="text-[14px] font-medium text-[#14284B]">
                Kirim kurir (barang kecil)
              </span>
            </label>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-[12.5px] text-red-700 font-medium">
            {error}
          </div>
        )}

        <button
          type="button"
          disabled={publishing}
          onClick={handlePublish}
          className="w-full py-3.5 rounded-xl bg-[#F57C00] hover:bg-[#E65100] active:scale-[0.99] text-white font-bold text-[15px] shadow-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
        >
          {publishing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Rocket className="w-4 h-4" />
          )}
          Mulai Jual / Konfirmasi
        </button>
      </main>
    </div>
  );
}
