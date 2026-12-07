import React, { useState } from 'react';
import { X, Package, MessageCircle, CheckCircle2, ShieldCheck, Store } from 'lucide-react';
import { formatRupiah, formatDateShort } from '../utils/format';
import { updateOrderStatus } from '../firebase/services';

export default function BuyerOrdersModal({
  initialTab = 'orders',
  orders,
  chats,
  onOpenChatRoom,
  onClose,
}) {
  const [tab, setTab] = useState(initialTab);
  const [updatingId, setUpdatingId] = useState(null);

  async function handleUpdateStatus(order, newStatus) {
    setUpdatingId(order.id);
    try {
      await updateOrderStatus(order.id, order.productId, newStatus);
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 flex flex-col justify-end">
      <div className="bg-white rounded-t-3xl w-full max-w-md mx-auto h-[80vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-[17px] font-extrabold text-[#14284B]">
            Aktivitas Pembeli
          </h2>
          <button type="button" onClick={onClose} className="p-1 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 flex gap-2">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`flex-1 py-2.5 rounded-xl text-[13px] font-bold flex items-center justify-center gap-1.5 transition ${
              tab === 'orders'
                ? 'bg-[#14284B] text-white'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            <Package className="w-4 h-4" />
            Pesanan ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('chats')}
            className={`flex-1 py-2.5 rounded-xl text-[13px] font-bold flex items-center justify-center gap-1.5 transition ${
              tab === 'chats'
                ? 'bg-[#14284B] text-white'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            <MessageCircle className="w-4 h-4" />
            Chat ({chats.length})
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F8FAFC] mt-3">
          {tab === 'orders' ? (
            orders.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-[13.5px]">
                Belum ada pesanan.
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[14px] font-extrabold text-[#14284B]">
                        {order.productTitle} × {order.quantity}
                      </div>
                      <div className="text-[12px] text-slate-500 mt-0.5">
                        {order.sellerName} · {formatDateShort(order.createdAt)}
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                        order.status === 'Selesai'
                          ? 'bg-[#F1F8E9] text-[#689F38]'
                          : order.status === 'Barang Diterima'
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-amber-50 text-[#F57C00]'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-slate-500">
                      {order.shippingOption} · {order.paymentMethod}
                    </span>
                    <span className="font-extrabold text-[#F57C00]">
                      {formatRupiah(order.totalPrice)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11.5px] text-[#689F38] font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{order.escrowStatus || 'Dana Ditahan (Escrow)'}</span>
                  </div>

                  {order.status === 'Menunggu COD' && (
                    <button
                      type="button"
                      disabled={updatingId === order.id}
                      onClick={() => handleUpdateStatus(order, 'Barang Diterima')}
                      className="w-full py-2.5 rounded-xl bg-[#14284B] text-white text-[12.5px] font-bold hover:bg-[#0E1D38] disabled:opacity-50"
                    >
                      Konfirmasi Barang Diterima
                    </button>
                  )}

                  {order.status === 'Barang Diterima' && (
                    <button
                      type="button"
                      disabled={updatingId === order.id}
                      onClick={() => handleUpdateStatus(order, 'Selesai')}
                      className="w-full py-2.5 rounded-xl bg-[#689F38] text-white text-[12.5px] font-bold hover:bg-[#558B2F] flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Selesaikan Pesanan &amp; Lepas Dana Escrow
                    </button>
                  )}
                </div>
              ))
            )
          ) : chats.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-[13.5px]">
              Belum ada percakapan chat.
            </div>
          ) : (
            chats.map((chat) => (
              <button
                key={chat.id}
                type="button"
                onClick={() => onOpenChatRoom(chat)}
                className="w-full bg-white rounded-2xl p-3.5 border border-slate-200 shadow-sm flex items-center gap-3 text-left hover:border-[#14284B] transition"
              >
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5 text-[#14284B]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[14px] font-bold text-[#14284B] truncate">
                    {chat.sellerName}
                  </div>
                  <div className="text-[12px] text-[#F57C00] font-semibold truncate">
                    {chat.productTitle}
                  </div>
                  <div className="text-[12px] text-slate-500 truncate mt-0.5">
                    {chat.lastMessage || 'Ketuk untuk membuka chat'}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
