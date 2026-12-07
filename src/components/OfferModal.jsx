import React, { useState } from 'react';
import { Minus, Plus, X, CheckCircle2, AlertCircle, Clock, Loader2 } from 'lucide-react';
import { formatRupiah, parseCurrencyInput } from '../utils/format';
import { submitOfferTransaction } from '../firebase/services';

export default function OfferModal({ product, buyer, onClose, onOfferAccepted }) {
  const [quantity, setQuantity] = useState(1);
  const [offerPrice, setOfferPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const numericOffer = parseCurrencyInput(offerPrice);

  async function handleSubmit() {
    setError('');
    if (numericOffer <= 0) {
      setError('Masukkan nominal tawaran terlebih dahulu.');
      return;
    }
    setLoading(true);
    try {
      const offer = await submitOfferTransaction({
        productId: product.id,
        buyer,
        offerPrice: numericOffer,
        quantity,
      });
      setResult(offer);
    } catch (err) {
      setError(err?.message || 'Gagal mengirim tawaran.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[1px] flex items-center justify-center p-5">
      <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl">
        <h2 className="text-[20px] font-extrabold text-[#14284B] text-center">Offer</h2>
        <p className="text-[13px] text-slate-500 text-center mt-1">
          Harga asli {formatRupiah(product.price)}
        </p>

        {/* Quantity Stepper */}
        <div className="mt-5">
          <label className="block text-[13px] font-bold text-[#14284B] mb-2">Jumlah</label>
          <div className="flex items-center justify-center gap-6">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-10 h-10 rounded-full border-2 border-[#14284B] text-[#14284B] flex items-center justify-center active:scale-95 transition"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="text-[20px] font-extrabold text-[#14284B] w-8 text-center">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="w-10 h-10 rounded-full border-2 border-[#14284B] text-[#14284B] flex items-center justify-center active:scale-95 transition"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Price Input */}
        <div className="mt-5">
          <label className="block text-[13px] font-bold text-[#14284B] mb-1.5">Harga</label>
          <div className="relative">
            <input
              type="text"
              inputMode="numeric"
              value={numericOffer > 0 ? formatRupiah(numericOffer) : ''}
              onChange={(e) => {
                setResult(null);
                setOfferPrice(e.target.value);
              }}
              placeholder="Rp 0"
              className="w-full pl-4 pr-11 py-3.5 rounded-xl border border-slate-300 text-[15px] font-bold text-[#14284B] placeholder:text-slate-400 focus:outline-none focus:border-[#14284B]"
            />
            {numericOffer > 0 && (
              <button
                type="button"
                onClick={() => {
                  setOfferPrice('');
                  setResult(null);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Result / Error feedback */}
        {error && (
          <div className="mt-3 p-3 rounded-xl bg-red-50 border border-red-200 text-[12.5px] text-red-700 font-medium">
            {error}
          </div>
        )}

        {result && (
          <div
            className={`mt-4 p-3.5 rounded-2xl border text-[12.5px] leading-snug ${
              result.status === 'accepted'
                ? 'bg-[#F1F8E9] border-[#689F38]/40 text-[#33691E]'
                : result.status === 'rejected'
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            <div className="flex items-start gap-2">
              {result.status === 'accepted' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#689F38]" />
              ) : result.status === 'rejected' ? (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              ) : (
                <Clock className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              )}
              <span>{result.responseMessage}</span>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-5 space-y-2.5">
          {result?.status === 'accepted' ? (
            <button
              type="button"
              onClick={() => onOfferAccepted(result)}
              className="w-full py-3.5 rounded-xl bg-[#689F38] hover:bg-[#558B2F] text-white font-bold text-[14.5px] shadow-sm transition"
            >
              Lanjut ke Checkout ({formatRupiah(result.offerPrice)})
            </button>
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={handleSubmit}
              className="w-full py-3.5 rounded-xl bg-[#14284B] hover:bg-[#0E1D38] text-white font-bold text-[14.5px] shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Ajukan Tawaran
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-xl border-2 border-[#14284B] text-[#14284B] font-bold text-[14.5px] hover:bg-slate-50 transition"
          >
            {result ? 'Tutup' : 'Batal'}
          </button>
        </div>
      </div>
    </div>
  );
}
