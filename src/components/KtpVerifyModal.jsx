import React, { useRef, useState } from 'react';
import { IdCard, CheckCircle2, X, Loader2 } from 'lucide-react';
import { compressImageToBase64 } from '../utils/imageCompress';
import { submitKtpVerification } from '../firebase/services';

export default function KtpVerifyModal({ user, onClose, onVerified }) {
  const [ktpBase64, setKtpBase64] = useState(user.ktpBase64 || '');
  const [sizeKb, setSizeKb] = useState(0);
  const [compressing, setCompressing] = useState(false);
  const [saving, setSaving] = useState(false);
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
      setKtpBase64(b64);
      setSizeKb(Math.round((b64.length * 0.75) / 1024));
    } catch (err) {
      setError(err?.message || 'Gagal mengompres foto KTP.');
    } finally {
      setCompressing(false);
    }
  }

  async function handleSave() {
    if (!ktpBase64) {
      setError('Unggah foto KTP terlebih dahulu.');
      return;
    }
    setSaving(true);
    try {
      await submitKtpVerification(user.uid, ktpBase64);
      onVerified?.();
      onClose();
    } catch (err) {
      setError(err?.message || 'Gagal menyimpan verifikasi KTP.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 flex items-center justify-center p-5">
      <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-extrabold text-[#14284B]">Verifikasi KTP</h2>
          <button type="button" onClick={onClose} className="p-1 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-[12.5px] text-slate-500 mt-1">
          Unggah foto KTP untuk mendapatkan badge <strong>Terverifikasi KTP</strong> yang tersinkronisasi di semua perangkat.
        </p>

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
          className="mt-4 w-full p-4 rounded-2xl border-2 border-dashed border-slate-300 hover:border-[#14284B] flex flex-col items-center justify-center gap-2 transition"
        >
          {ktpBase64 ? (
            <>
              <img
                src={ktpBase64}
                alt="KTP Preview"
                className="w-full h-36 object-cover rounded-xl border border-slate-200"
              />
              <span className="text-[12px] font-bold text-[#689F38] flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                Siap diverifikasi {sizeKb > 0 ? `(${sizeKb} KB)` : ''}
              </span>
            </>
          ) : (
            <>
              <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
                <IdCard className="w-6 h-6 text-[#14284B]" />
              </div>
              <span className="text-[13px] font-semibold text-[#14284B]">
                {compressing ? 'Mengompres foto...' : 'Ketuk untuk unggah foto KTP'}
              </span>
              <span className="text-[11px] text-slate-400">Otomatis dikompres &lt; 200 KB</span>
            </>
          )}
        </button>

        {error && (
          <p className="mt-3 text-[12px] text-red-600 font-medium">{error}</p>
        )}

        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 rounded-xl border border-slate-300 text-[#14284B] font-bold text-[13.5px]"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={saving || compressing || !ktpBase64}
            onClick={handleSave}
            className="flex-1 py-3 rounded-xl bg-[#689F38] hover:bg-[#558B2F] text-white font-bold text-[13.5px] flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Verifikasi
          </button>
        </div>
      </div>
    </div>
  );
}
