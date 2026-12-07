import React, { useState } from 'react';
import { ArrowLeft, Store, ShoppingBag } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

export default function RoleSelectScreen({ onBack, onSelectRole }) {
  const [selected, setSelected] = useState('buyer');

  function handleChoose(role) {
    setSelected(role);
    onSelectRole(role);
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="h-1.5 bg-[#F57C00] w-full safe-top" />

      <div className="px-6 pt-5 pb-8 max-w-md mx-auto w-full flex-1 flex flex-col">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-[14px] font-bold text-[#14284B] self-start py-1"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali
        </button>

        <div className="mt-10 flex flex-col items-center">
          <BrandLogo size="md" showText />

          <h1 className="text-[22px] font-extrabold text-[#14284B] mt-6">
            Daftar sebagai apa?
          </h1>
          <p className="text-[13.5px] text-slate-500 mt-1">
            Pilih peranmu di Preloved Hub
          </p>

          <div className="w-full mt-8 space-y-3.5">
            <button
              type="button"
              onClick={() => handleChoose('seller')}
              className={`w-full py-4 rounded-2xl border-2 font-bold text-[15px] flex items-center justify-center gap-2.5 transition active:scale-[0.99] ${
                selected === 'seller'
                  ? 'bg-[#14284B] border-[#14284B] text-white shadow-sm'
                  : 'bg-white border-[#14284B] text-[#14284B] hover:bg-slate-50'
              }`}
            >
              <Store className="w-5 h-5" />
              Penjual
            </button>

            <button
              type="button"
              onClick={() => handleChoose('buyer')}
              className={`w-full py-4 rounded-2xl border-2 font-bold text-[15px] flex items-center justify-center gap-2.5 transition active:scale-[0.99] ${
                selected === 'buyer'
                  ? 'bg-[#14284B] border-[#14284B] text-white shadow-sm'
                  : 'bg-white border-[#14284B] text-[#14284B] hover:bg-slate-50'
              }`}
            >
              <ShoppingBag className="w-5 h-5" />
              Pembeli
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
