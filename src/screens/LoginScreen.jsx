import React, { useState } from 'react';
import { MapPin, BadgeDollarSign, Zap, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { loginUser, loginDemoAccount } from '../firebase/services';

export default function LoginScreen({ onGoRegister, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Masukkan email dan password Anda.');
      return;
    }
    setLoading(true);
    try {
      const profile = await loginUser(email, password);
      onLoginSuccess(profile);
    } catch (err) {
      const code = err?.code || '';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setError('Email atau password salah. Pastikan Anda sudah mendaftar.');
      } else if (code === 'auth/invalid-email') {
        setError('Format email tidak valid.');
      } else {
        setError(err?.message || 'Gagal login. Periksa koneksi internet Anda.');
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin(role) {
    setError('');
    setLoading(true);
    try {
      const profile = await loginDemoAccount(role);
      onLoginSuccess(profile);
    } catch (err) {
      setError(err?.message || 'Gagal masuk dengan akun demo.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Top warm orange bar matching Figma */}
      <div className="h-1.5 bg-[#F57C00] w-full safe-top" />

      <div className="flex-1 px-6 pt-8 pb-8 max-w-md mx-auto w-full flex flex-col justify-between">
        <div>
          <BrandLogo size="lg" showText />

          <div className="text-center mt-5">
            <h1 className="text-[26px] font-extrabold text-[#14284B] leading-tight">
              Welcome to
              <br />
              Preloved Hub
            </h1>
            <p className="text-[13px] text-slate-500 mt-2 leading-relaxed px-2">
              Ubah perabot lama jadi uang tunai: cepat, aman, dan ramah lingkungan.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-[13px] font-bold text-[#14284B] mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Masukkan email"
                autoComplete="email"
                className="w-full px-4 py-3.5 rounded-xl border border-slate-300 text-[14px] text-[#14284B] placeholder:text-slate-400 focus:outline-none focus:border-[#14284B] focus:ring-2 focus:ring-[#14284B]/10"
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
                placeholder="Masukkan password"
                autoComplete="current-password"
                className="w-full px-4 py-3.5 rounded-xl border border-slate-300 text-[14px] text-[#14284B] placeholder:text-slate-400 focus:outline-none focus:border-[#14284B] focus:ring-2 focus:ring-[#14284B]/10"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-[12.5px] text-red-700 font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-[#14284B] hover:bg-[#0E1D38] active:scale-[0.99] text-white font-bold text-[15px] shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Login
            </button>
          </form>

          <p className="text-center text-[13.5px] text-slate-600 mt-4">
            Belum punya akun?{' '}
            <button
              type="button"
              onClick={onGoRegister}
              className="font-bold text-[#14284B] underline underline-offset-4"
            >
              Daftar
            </button>
          </p>

          {/* Info Card matching Figma */}
          <div className="mt-6 rounded-2xl bg-[#F5EFE3] p-4 space-y-3">
            <div className="text-[11px] font-extrabold tracking-wider text-[#689F38] uppercase">
              KENAPA PRELOVED HUB?
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#14284B] shrink-0 mt-0.5" />
              <p className="text-[12.5px] text-slate-700 leading-snug">
                <strong className="text-[#14284B]">Smart Radius Filter.</strong> Cari barang kos dalam beberapa KM, cocok untuk COD.
              </p>
            </div>

            <div className="flex items-start gap-3">
              <BadgeDollarSign className="w-4 h-4 text-[#14284B] shrink-0 mt-0.5" />
              <p className="text-[12.5px] text-slate-700 leading-snug">
                <strong className="text-[#14284B]">Auto Accept &amp; Fixed Price.</strong> Nego di bawah harga dasar otomatis ditolak.
              </p>
            </div>

            <div className="flex items-start gap-3">
              <Zap className="w-4 h-4 text-[#14284B] shrink-0 mt-0.5" />
              <p className="text-[12.5px] text-slate-700 leading-snug">
                <strong className="text-[#14284B]">Mode Urgent &amp; KTP Login.</strong> Prioritas jual cepat dan identitas terverifikasi.
              </p>
            </div>
          </div>
        </div>

        {/* Footer & Discreet Collapsible Demo Accounts */}
        <div className="mt-6 pt-2 text-center">
          <p className="text-[11px] font-bold text-[#14284B]">
            PRELOVED HUB • Marketplace lokal untuk jual-beli perabot kos sebelum pindahan.
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            0877-6277-2168 • support@prelovedhub.co.id
          </p>
          <p className="text-[11px] text-slate-500">
            Jl. Siwalankerto V No. 1, Wonocolo, Surabaya
          </p>

          {/* Secondary / Collapsed Demo Option */}
          <div className="mt-4 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setDemoOpen((v) => !v)}
              className="inline-flex items-center gap-1 text-[11.5px] text-slate-400 hover:text-slate-600 font-medium"
            >
              Akun Demo (Pengujian)
              {demoOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {demoOpen && (
              <div className="mt-2.5 flex gap-2 justify-center">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoLogin('buyer')}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-[12px] font-semibold text-[#14284B] hover:bg-slate-100 disabled:opacity-50"
                >
                  Demo Pembeli
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoLogin('seller')}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-[12px] font-semibold text-[#14284B] hover:bg-slate-100 disabled:opacity-50"
                >
                  Demo Penjual
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
