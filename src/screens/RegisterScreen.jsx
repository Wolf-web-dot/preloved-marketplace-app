import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, IdCard, MapPin, CheckCircle2, Loader2 } from 'lucide-react';
import { compressImageToBase64 } from '../utils/imageCompress';
import { getCurrentLocation, DEFAULT_LOCATION } from '../utils/location';
import { registerUser } from '../firebase/services';

export default function RegisterScreen({ role, onBack, onRegisterSuccess }) {
  const isSeller = role === 'seller';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState('Laki-laki');
  const [address, setAddress] = useState('');
  const [ktpBase64, setKtpBase64] = useState('');
  const [ktpSizeKb, setKtpSizeKb] = useState(0);
  const [location, setLocation] = useState(DEFAULT_LOCATION);
  const [loading, setLoading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  useEffect(() => {
    getCurrentLocation().then((loc) => setLocation(loc));
  }, []);

  async function handleKtpChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setCompressing(true);
    try {
      const base64 = await compressImageToBase64(file, {
        maxWidth: 720,
        quality: 0.65,
        maxBytes: 195 * 1024,
      });
      setKtpBase64(base64);
      setKtpSizeKb(Math.round((base64.length * 0.75) / 1024));
    } catch (err) {
      setError(err?.message || 'Gagal mengompres foto KTP.');
    } finally {
      setCompressing(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Nama lengkap wajib diisi.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Masukkan alamat email yang valid.');
      return;
    }
    if (password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }

    setLoading(true);
    try {
      const profile = await registerUser({
        name,
        email,
        password,
        role,
        birthDate,
        gender,
        address,
        ktpBase64,
        location,
      });
      onRegisterSuccess(profile);
    } catch (err) {
      const code = err?.code || '';
      if (code === 'auth/email-already-in-use') {
        setError('Email sudah terdaftar. Silakan kembali ke halaman Login.');
      } else if (code === 'auth/weak-password') {
        setError('Password terlalu lemah (minimal 6 karakter).');
      } else {
        setError(err?.message || 'Gagal mendaftar. Coba lagi.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="h-1.5 bg-[#F57C00] w-full safe-top" />

      <div className="px-6 pt-5 pb-10 max-w-md mx-auto w-full flex-1">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-[14px] font-bold text-[#14284B] py-1"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali
        </button>

        <div className="mt-4">
          <h1 className="text-[24px] font-extrabold text-[#14284B]">
            {isSeller ? 'Data Diri Penjual' : 'Daftar Akun'}
          </h1>
          <p className="text-[13.5px] text-slate-500 mt-0.5">
            {isSeller
              ? 'Lengkapi data untuk mulai berjualan'
              : 'Isi data dirimu untuk mulai berbelanja'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-[13px] font-bold text-[#14284B] mb-1.5">
              Nama Lengkap
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama sesuai KTP"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-[14px] text-[#14284B] placeholder:text-slate-400 focus:outline-none focus:border-[#14284B]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5">
            <div>
              <label className="block text-[13px] font-bold text-[#14284B] mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@contoh.com"
                autoComplete="email"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-[14px] text-[#14284B] placeholder:text-slate-400 focus:outline-none focus:border-[#14284B]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-bold text-[#14284B] mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                autoComplete="new-password"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-[14px] text-[#14284B] placeholder:text-slate-400 focus:outline-none focus:border-[#14284B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-bold text-[#14284B] mb-1.5">
              {isSeller ? 'Tanggal Lahir' : 'Tanggal lahir'}
            </label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-[14px] text-[#14284B] focus:outline-none focus:border-[#14284B]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-bold text-[#14284B] mb-1.5">
              Gender
            </label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-[14px] text-[#14284B] bg-white focus:outline-none focus:border-[#14284B]"
            >
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-bold text-[#14284B] mb-1.5">
              Foto KTP <span className="text-slate-400 font-normal">(opsional untuk badge Terverifikasi KTP)</span>
            </label>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleKtpChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full p-3.5 rounded-2xl border-2 border-dashed border-slate-300 hover:border-[#14284B] transition flex items-center gap-3.5 text-left"
            >
              {ktpBase64 ? (
                <img
                  src={ktpBase64}
                  alt="Preview KTP"
                  className="w-16 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <div className="w-16 h-12 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                  <IdCard className="w-6 h-6 text-slate-400" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                {compressing ? (
                  <p className="text-[13px] text-[#14284B] font-semibold">Mengompres foto KTP...</p>
                ) : ktpBase64 ? (
                  <div>
                    <p className="text-[13px] font-bold text-[#689F38] flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      Foto KTP siap ({ktpSizeKb} KB)
                    </p>
                    <p className="text-[11.5px] text-slate-500">Ketuk untuk mengganti foto</p>
                  </div>
                ) : (
                  <p className="text-[13.5px] text-slate-500">Ketuk untuk unggah foto KTP</p>
                )}
              </div>
            </button>
          </div>

          <div>
            <label className="block text-[13px] font-bold text-[#14284B] mb-1.5">
              Alamat
            </label>
            <textarea
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={isSeller ? 'Alamat lengkap' : 'Alamat lengkap pengiriman'}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-[14px] text-[#14284B] placeholder:text-slate-400 focus:outline-none focus:border-[#14284B] resize-none"
            />
            <div className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-[#689F38]" />
              <span>Area GPS: {location.areaName} ({location.latitude.toFixed(4)}, {location.longitude.toFixed(4)})</span>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-[12.5px] text-red-700 font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || compressing}
            className="w-full py-3.5 rounded-xl bg-[#14284B] hover:bg-[#0E1D38] active:scale-[0.99] text-white font-bold text-[15px] shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSeller ? 'Daftar / Masuk' : 'Submit'}
          </button>
        </form>
      </div>
    </div>
  );
}
