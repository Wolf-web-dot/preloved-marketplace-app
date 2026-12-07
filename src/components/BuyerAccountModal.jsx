import React from 'react';
import { User, Store, LogOut, ShieldCheck, IdCard, Package, MessageCircle } from 'lucide-react';

export default function BuyerAccountModal({
  user,
  ordersCount,
  chatsCount,
  onSwitchToSeller,
  onOpenKtpVerify,
  onOpenOrders,
  onOpenChats,
  onLogout,
  onClose,
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[1px] flex items-center justify-center p-5">
      <div className="bg-white rounded-3xl w-full max-w-sm p-6 text-center shadow-2xl">
        <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto">
          <User className="w-7 h-7 text-[#14284B]" />
        </div>

        <h2 className="text-[20px] font-extrabold text-[#14284B] mt-3">
          {user.name || 'Pembeli'}
        </h2>

        <div className="mt-1 flex items-center justify-center gap-1.5 flex-wrap">
          <span className="text-[12px] font-semibold text-slate-500">Pembeli</span>
          {user.isKtpVerified ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F1F8E9] text-[#689F38] text-[11px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Terverifikasi KTP
            </span>
          ) : (
            <button
              type="button"
              onClick={onOpenKtpVerify}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-[#F57C00] text-[11px] font-bold"
            >
              <IdCard className="w-3.5 h-3.5" />
              Verifikasi KTP
            </button>
          )}
        </div>

        <p className="text-[12.5px] text-slate-400 mt-1.5 px-2">
          {user.address ? user.address : 'Alamat belum diisi'}
        </p>

        {/* Quick stats links */}
        <div className="grid grid-cols-2 gap-2.5 mt-4">
          <button
            type="button"
            onClick={onOpenOrders}
            className="py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-200 text-[12.5px] font-bold text-[#14284B] flex items-center justify-center gap-1.5 hover:bg-slate-100"
          >
            <Package className="w-4 h-4 text-[#689F38]" />
            Pesanan ({ordersCount})
          </button>
          <button
            type="button"
            onClick={onOpenChats}
            className="py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-200 text-[12.5px] font-bold text-[#14284B] flex items-center justify-center gap-1.5 hover:bg-slate-100"
          >
            <MessageCircle className="w-4 h-4 text-[#F57C00]" />
            Chat ({chatsCount})
          </button>
        </div>

        {/* Main Actions matching Pembeli · Akun.png */}
        <div className="mt-4 space-y-2.5">
          <button
            type="button"
            onClick={onSwitchToSeller}
            className="w-full py-3.5 rounded-xl bg-[#14284B] hover:bg-[#0E1D38] text-white font-bold text-[14.5px] flex items-center justify-center gap-2 transition"
          >
            <Store className="w-4 h-4" />
            Pindah ke Penjual
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="w-full py-3 rounded-xl border-2 border-[#14284B] text-[#14284B] font-bold text-[14.5px] flex items-center justify-center gap-2 hover:bg-slate-50 transition"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 text-[13.5px] font-semibold text-slate-500 hover:text-[#14284B]"
        >
          Tutup
        </button>
      </div>
    </div>
  );
}
