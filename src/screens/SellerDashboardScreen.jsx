import React, { useMemo, useState } from 'react';
import {
  Menu,
  Plus,
  Box,
  Zap,
  LayoutGrid,
  ShoppingBag,
  LogOut,
  User,
  ShieldCheck,
  IdCard,
  MessageCircle,
  Handshake,
  Package,
  Trash2,
  Check,
  X,
} from 'lucide-react';
import ProductImage from '../components/ProductImage';
import { formatRupiah, formatDateShort } from '../utils/format';
import {
  toggleProductUrgent,
  deleteProduct,
  respondToOffer,
  updateOrderStatus,
} from '../firebase/services';

export default function SellerDashboardScreen({
  user,
  products,
  offers,
  orders,
  chats,
  onStartUpload,
  onViewAdDetail,
  onOpenChatRoom,
  onOpenKtpVerify,
  onSwitchToBuyer,
  onLogout,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('products'); // products | offers | orders | chats

  const myProducts = useMemo(
    () => products.filter((p) => p.sellerId === user.uid),
    [products, user.uid]
  );

  const activeCount = useMemo(
    () => myProducts.filter((p) => p.status === 'active').length,
    [myProducts]
  );

  const pendingOffersCount = useMemo(
    () => offers.filter((o) => o.status === 'pending').length,
    [offers]
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col pb-12">
      {/* Header matching Penjual · Dashboard.png */}
      <header className="bg-[#14284B] text-white px-4 py-3.5 safe-top sticky top-0 z-20 shadow-sm">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Menu"
              className="p-1 -ml-1"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-[18px] font-extrabold tracking-tight">Penjual</h1>
          </div>

          <div className="w-9 h-9 rounded-xl bg-white p-1 flex items-center justify-center shadow-sm">
            <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
          </div>
        </div>
      </header>

      <main className="px-4 pt-4 max-w-md mx-auto w-full space-y-4">
        {/* Card 1: Mulai Jual */}
        <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h2 className="text-[16px] font-extrabold text-[#14284B]">Mulai Jual</h2>
          <p className="text-[13px] text-slate-500 mt-1">
            Unggah barang preloved-mu dan temukan pembeli terdekat.
          </p>
          <button
            type="button"
            onClick={onStartUpload}
            className="mt-4 w-full py-3.5 rounded-xl bg-[#F57C00] hover:bg-[#E65100] active:scale-[0.99] text-white font-bold text-[15px] shadow-sm flex items-center justify-center gap-2 transition"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
            Jual barang preloved
          </button>
        </section>

        {/* Card 2: Statistik Toko */}
        <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h2 className="text-[16px] font-extrabold text-[#14284B]">Statistik Toko</h2>
          <div className="mt-3.5 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center">
              <Box className="w-6 h-6 text-[#14284B]" />
            </div>
            <div>
              <div className="text-[12.5px] text-slate-500">Barang aktif</div>
              <div className="text-[22px] font-extrabold text-[#14284B] leading-tight">
                ({activeCount})
              </div>
            </div>
          </div>

          {/* Real-time quick tabs for Seller Dashboard */}
          <div className="mt-4 pt-3.5 border-t border-slate-100 grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`py-2 px-1 rounded-xl text-[11.5px] font-bold transition ${
                activeTab === 'products'
                  ? 'bg-[#14284B] text-white'
                  : 'bg-slate-50 text-slate-600'
              }`}
            >
              Barang ({myProducts.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('offers')}
              className={`py-2 px-1 rounded-xl text-[11.5px] font-bold transition relative ${
                activeTab === 'offers'
                  ? 'bg-[#14284B] text-white'
                  : 'bg-slate-50 text-slate-600'
              }`}
            >
              Offer ({offers.length})
              {pendingOffersCount > 0 && (
                <span className="ml-1 inline-block w-2 h-2 rounded-full bg-[#F57C00]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`py-2 px-1 rounded-xl text-[11.5px] font-bold transition ${
                activeTab === 'orders'
                  ? 'bg-[#14284B] text-white'
                  : 'bg-slate-50 text-slate-600'
              }`}
            >
              Order ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('chats')}
              className={`py-2 px-1 rounded-xl text-[11.5px] font-bold transition ${
                activeTab === 'chats'
                  ? 'bg-[#14284B] text-white'
                  : 'bg-slate-50 text-slate-600'
              }`}
            >
              Chat ({chats.length})
            </button>
          </div>
        </section>

        {/* Tab 1: Barang Saya */}
        {activeTab === 'products' && (
          <section>
            <h2 className="text-[16px] font-extrabold text-[#14284B] mb-3">
              Barang Saya
            </h2>

            {myProducts.length === 0 ? (
              <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-10 text-center">
                <Box className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-[13.5px] text-slate-400 mt-3 leading-relaxed">
                  Belum ada barang aktif.
                  <br />
                  Ayo jual barang pertamamu!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {myProducts.map((product) => (
                  <div
                    key={product.id}
                    className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex gap-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => onViewAdDetail(product)}
                      className="shrink-0"
                    >
                      <ProductImage
                        imageBase64={product.imageBase64}
                        imageUrl={product.imageUrl}
                        imagePreset={product.imagePreset}
                        alt={product.title}
                        className="w-20 h-20"
                        rounded="rounded-xl"
                      />
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onViewAdDetail(product)}
                          className="text-left min-w-0"
                        >
                          <h3 className="text-[14px] font-extrabold text-[#14284B] truncate">
                            {product.title}
                          </h3>
                          <div className="text-[14.5px] font-extrabold text-[#F57C00] mt-0.5">
                            {formatRupiah(product.price)}
                          </div>
                        </button>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold shrink-0 ${
                            product.status === 'active'
                              ? 'bg-[#F1F8E9] text-[#689F38]'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {product.status === 'active'
                            ? 'Aktif'
                            : product.status === 'reserved'
                            ? 'Dipesan'
                            : 'Terjual'}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            toggleProductUrgent(product.id, !product.isUrgent)
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
                            product.isUrgent
                              ? 'bg-[#F57C00] text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <Zap className="w-3 h-3" />
                          {product.isUrgent ? 'Urgent Aktif' : 'Boost Urgent'}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Hapus "${product.title}"?`)) {
                              deleteProduct(product.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-500"
                          aria-label="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Tab 2: Tawaran Masuk (Real-Time Offers) */}
        {activeTab === 'offers' && (
          <section className="space-y-3">
            <h2 className="text-[16px] font-extrabold text-[#14284B] flex items-center gap-2">
              <Handshake className="w-4 h-4 text-[#F57C00]" />
              Tawaran Masuk
            </h2>
            {offers.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-8 text-center text-[13px] text-slate-400">
                Belum ada tawaran masuk dari pembeli.
              </div>
            ) : (
              offers.map((offer) => (
                <div
                  key={offer.id}
                  className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[14px] font-extrabold text-[#14284B]">
                        {offer.productTitle}
                      </div>
                      <div className="text-[12px] text-slate-500">
                        Dari: {offer.buyerName} · {offer.quantity || 1} unit
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        offer.status === 'accepted'
                          ? 'bg-[#F1F8E9] text-[#689F38]'
                          : offer.status === 'rejected'
                          ? 'bg-red-50 text-red-600'
                          : 'bg-amber-50 text-[#F57C00]'
                      }`}
                    >
                      {offer.status === 'accepted'
                        ? 'Diterima'
                        : offer.status === 'rejected'
                        ? 'Ditolak'
                        : 'Menunggu'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-slate-500">
                      Harga asli: {formatRupiah(offer.productPrice)}
                    </span>
                    <span className="font-extrabold text-[#F57C00]">
                      Tawar: {formatRupiah(offer.offerPrice)}
                    </span>
                  </div>

                  {offer.status === 'pending' && (
                    <div className="pt-1 flex gap-2">
                      <button
                        type="button"
                        onClick={() => respondToOffer(offer.id, 'accepted')}
                        className="flex-1 py-2 rounded-xl bg-[#689F38] text-white text-[12.5px] font-bold flex items-center justify-center gap-1"
                      >
                        <Check className="w-4 h-4" />
                        Terima
                      </button>
                      <button
                        type="button"
                        onClick={() => respondToOffer(offer.id, 'rejected')}
                        className="flex-1 py-2 rounded-xl border border-red-300 text-red-600 text-[12.5px] font-bold flex items-center justify-center gap-1"
                      >
                        <X className="w-4 h-4" />
                        Tolak
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </section>
        )}

        {/* Tab 3: Pesanan Masuk */}
        {activeTab === 'orders' && (
          <section className="space-y-3">
            <h2 className="text-[16px] font-extrabold text-[#14284B] flex items-center gap-2">
              <Package className="w-4 h-4 text-[#689F38]" />
              Pesanan Masuk
            </h2>
            {orders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-8 text-center text-[13px] text-slate-400">
                Belum ada pesanan masuk.
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[14px] font-extrabold text-[#14284B]">
                        {order.productTitle} × {order.quantity}
                      </div>
                      <div className="text-[12px] text-slate-500">
                        Pembeli: {order.buyerName} · {formatDateShort(order.createdAt)}
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        order.status === 'Selesai'
                          ? 'bg-[#F1F8E9] text-[#689F38]'
                          : 'bg-amber-50 text-[#F57C00]'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="text-[12px] text-slate-500">
                    Alamat/COD: {order.buyerAddress}
                  </div>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-[#689F38] font-semibold">
                      {order.escrowStatus}
                    </span>
                    <span className="font-extrabold text-[#14284B]">
                      {formatRupiah(order.totalPrice)}
                    </span>
                  </div>

                  {order.status === 'Menunggu COD' && (
                    <button
                      type="button"
                      onClick={() =>
                        updateOrderStatus(order.id, order.productId, 'Barang Diterima')
                      }
                      className="w-full py-2 rounded-xl bg-[#14284B] text-white text-[12.5px] font-bold"
                    >
                      Tandai Barang Diserahkan / Diterima
                    </button>
                  )}
                </div>
              ))
            )}
          </section>
        )}

        {/* Tab 4: Chat Pembeli */}
        {activeTab === 'chats' && (
          <section className="space-y-3">
            <h2 className="text-[16px] font-extrabold text-[#14284B] flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#14284B]" />
              Chat Pembeli
            </h2>
            {chats.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-8 text-center text-[13px] text-slate-400">
                Belum ada chat masuk dari pembeli.
              </div>
            ) : (
              chats.map((chat) => (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => onOpenChatRoom(chat)}
                  className="w-full bg-white rounded-2xl p-3.5 border border-slate-100 shadow-sm flex items-center gap-3 text-left"
                >
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                    <User className="w-5 h-5 text-[#14284B]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[14px] font-bold text-[#14284B] truncate">
                      {chat.buyerName}
                    </div>
                    <div className="text-[12px] text-[#F57C00] font-semibold truncate">
                      {chat.productTitle}
                    </div>
                    <div className="text-[12px] text-slate-500 truncate mt-0.5">
                      {chat.lastMessage || 'Ketuk untuk membalas'}
                    </div>
                  </div>
                </button>
              ))
            )}
          </section>
        )}
      </main>

      {/* Slide-out Seller Menu Drawer matching Penjual · Menu.png */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="w-72 max-w-[80vw] bg-white h-full shadow-2xl flex flex-col justify-between">
            <div>
              {/* Navy Drawer Header */}
              <div className="bg-[#14284B] text-white px-5 pt-10 pb-6 safe-top">
                <div className="w-14 h-14 rounded-full bg-white/15 flex items-center justify-center">
                  <User className="w-7 h-7 text-white" />
                </div>
                <div className="text-[19px] font-extrabold mt-3">
                  {user.name || 'Penjual'}
                </div>
                <div className="text-[13px] text-white/75 mt-0.5">
                  {user.storeName || 'Toko Saya'}
                </div>
                {user.isKtpVerified && (
                  <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#689F38]/25 text-[#AED581] text-[11px] font-bold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Terverifikasi KTP
                  </div>
                )}
              </div>

              {/* Menu Links */}
              <nav className="p-3 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('products');
                    setDrawerOpen(false);
                  }}
                  className="w-full px-3.5 py-3 rounded-xl hover:bg-slate-50 text-[#14284B] font-bold text-[14.5px] flex items-center gap-3 text-left"
                >
                  <LayoutGrid className="w-5 h-5" />
                  Dashboard Penjual
                </button>

                {!user.isKtpVerified && (
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onOpenKtpVerify();
                    }}
                    className="w-full px-3.5 py-3 rounded-xl hover:bg-slate-50 text-[#F57C00] font-bold text-[14.5px] flex items-center gap-3 text-left"
                  >
                    <IdCard className="w-5 h-5" />
                    Verifikasi KTP
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onSwitchToBuyer();
                  }}
                  className="w-full px-3.5 py-3 rounded-xl hover:bg-slate-50 text-[#14284B] font-bold text-[14.5px] flex items-center gap-3 text-left"
                >
                  <ShoppingBag className="w-5 h-5" />
                  Pindah ke Pembeli
                </button>
              </nav>
            </div>

            {/* Bottom Logout */}
            <div className="p-4 border-t border-slate-100 safe-bottom">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onLogout();
                }}
                className="w-full px-3.5 py-2.5 rounded-xl hover:bg-red-50 text-red-600 font-bold text-[14.5px] flex items-center gap-3"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>
            </div>
          </div>

          <div
            className="flex-1 bg-slate-900/50"
            onClick={() => setDrawerOpen(false)}
          />
        </div>
      )}
    </div>
  );
}
