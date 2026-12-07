import React, { useState } from 'react';
import {
  ArrowLeft,
  MapPin,
  Store,
  Minus,
  Plus,
  QrCode,
  Landmark,
  Wallet,
  Check,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import ProductImage from '../components/ProductImage';
import { formatRupiah, ESCROW_ADMIN_FEE } from '../utils/format';
import { createOrderTransaction } from '../firebase/services';

const PAYMENT_METHODS = [
  { id: 'QRIS', label: 'QRIS', icon: QrCode },
  { id: 'BCA', label: 'BCA', icon: Landmark },
  { id: 'dll (Transfer Bank / E-Wallet)', label: 'dll (Transfer Bank / E-Wallet)', icon: Wallet },
];

export default function CheckoutScreen({
  product,
  unitPrice,
  initialQuantity = 1,
  user,
  onBack,
  onOrderDone,
}) {
  const [address, setAddress] = useState(
    user.address || 'Jl. Siwalankerto V No. 1, Wonocolo, Surabaya'
  );
  const [quantity, setQuantity] = useState(initialQuantity);
  const [shippingOption, setShippingOption] = useState(
    product.shippingOptions?.[0] || 'Ambil sendiri / COD'
  );
  const [paymentMethod, setPaymentMethod] = useState('QRIS');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);

  const subtotal = (Number(unitPrice) || product.price) * quantity;
  const total = subtotal + ESCROW_ADMIN_FEE;

  async function handleCreateOrder() {
    setError('');
    if (!address.trim()) {
      setError('Alamat pengiriman/COD wajib diisi.');
      return;
    }
    setLoading(true);
    try {
      const order = await createOrderTransaction({
        product,
        buyer: user,
        buyerAddress: address,
        quantity,
        unitPrice,
        shippingOption,
        paymentMethod,
      });
      setCreatedOrder(order);
    } catch (err) {
      setError(err?.message || 'Gagal membuat pesanan.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col pb-24">
      <header className="bg-[#14284B] text-white px-4 py-4 safe-top sticky top-0 z-20">
        <div className="max-w-md mx-auto flex items-center gap-3">
          <button type="button" onClick={onBack} className="p-1 -ml-1">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[17px] font-extrabold">checkout</h1>
        </div>
      </header>

      <main className="px-4 pt-4 max-w-md mx-auto w-full space-y-4">
        {/* Card 1: Alamat */}
        <section className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 text-[14px] font-extrabold text-[#14284B] mb-2.5">
            <MapPin className="w-4 h-4 text-[#F57C00]" />
            <span>Alamat</span>
          </div>
          <textarea
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Masukkan alamat lengkap / titik COD"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-[13.5px] text-[#14284B] focus:outline-none focus:border-[#14284B] resize-none"
          />
        </section>

        {/* Card 2: Product & Seller */}
        <section className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 text-[13.5px] font-extrabold text-[#14284B] mb-3">
            <Store className="w-4 h-4 text-[#14284B]" />
            <span>{product.sellerName}</span>
          </div>

          <div className="flex items-center gap-3.5">
            <ProductImage
              imageBase64={product.imageBase64}
              imageUrl={product.imageUrl}
              imagePreset={product.imagePreset}
              alt={product.title}
              className="w-16 h-16 shrink-0"
              rounded="rounded-xl"
            />
            <div className="flex-1 min-w-0">
              <div className="text-[14px] font-bold text-[#14284B] truncate">
                {product.title}
              </div>
              <div className="text-[14.5px] font-extrabold text-[#14284B] mt-0.5">
                {formatRupiah(unitPrice)}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-7 h-7 rounded-full border border-[#14284B] text-[#14284B] flex items-center justify-center"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-[14px] font-bold w-5 text-center">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="w-7 h-7 rounded-full border border-[#14284B] text-[#14284B] flex items-center justify-center"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* Card 3: Opsi pengiriman */}
        <section className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <h2 className="text-[14px] font-extrabold text-[#14284B] mb-2.5">
            Opsi pengiriman
          </h2>
          <div className="space-y-2">
            {(product.shippingOptions?.length
              ? product.shippingOptions
              : ['Ambil sendiri / COD']
            ).map((opt) => (
              <label
                key={opt}
                className={`flex items-center gap-3 px-3.5 py-3 rounded-xl border cursor-pointer transition ${
                  shippingOption === opt
                    ? 'border-[#14284B] bg-slate-50'
                    : 'border-slate-200'
                }`}
              >
                <input
                  type="radio"
                  name="shipping"
                  checked={shippingOption === opt}
                  onChange={() => setShippingOption(opt)}
                  className="accent-[#14284B] w-4 h-4"
                />
                <span className="text-[13.5px] font-medium text-[#14284B]">{opt}</span>
              </label>
            ))}
          </div>
        </section>

        {/* Card 4: Metode pembayaran (Simulasi Escrow) */}
        <section className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-[14px] font-extrabold text-[#14284B]">
              Metode pembayaran
            </h2>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#689F38] bg-[#F1F8E9] px-2 py-0.5 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
              Escrow
            </span>
          </div>

          <div className="space-y-2">
            {PAYMENT_METHODS.map(({ id, label, icon: Icon }) => (
              <label
                key={id}
                className={`flex items-center gap-3 px-3.5 py-3 rounded-xl border cursor-pointer transition ${
                  paymentMethod === id
                    ? 'border-[#14284B] bg-slate-50'
                    : 'border-slate-200'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === id}
                  onChange={() => setPaymentMethod(id)}
                  className="accent-[#14284B] w-4 h-4"
                />
                <Icon className="w-4 h-4 text-[#14284B]" />
                <span className="text-[13.5px] font-medium text-[#14284B]">{label}</span>
              </label>
            ))}
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 text-[12px] text-slate-500 space-y-1">
            <div className="flex justify-between">
              <span>Subtotal barang</span>
              <span className="font-semibold text-[#14284B]">{formatRupiah(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Biaya admin Escrow (simulasi)</span>
              <span className="font-semibold text-[#14284B]">{formatRupiah(ESCROW_ADMIN_FEE)}</span>
            </div>
          </div>
        </section>

        {/* Total Navy Pill matching Pembeli · Checkout.png */}
        <div className="rounded-2xl bg-[#14284B] text-white px-5 py-4 flex items-center justify-between shadow-sm">
          <span className="text-[15px] font-bold">Total</span>
          <span className="text-[20px] font-extrabold">{formatRupiah(total)}</span>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-[12.5px] text-red-700 font-medium">
            {error}
          </div>
        )}
      </main>

      {/* Bottom Orange CTA */}
      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 px-4 py-3 safe-bottom z-20">
        <div className="max-w-md mx-auto">
          <button
            type="button"
            disabled={loading}
            onClick={handleCreateOrder}
            className="w-full py-3.5 rounded-xl bg-[#F57C00] hover:bg-[#E65100] text-white font-bold text-[15px] shadow-sm active:scale-[0.99] transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Buat Pesanan
          </button>
        </div>
      </div>

      {/* Order Success Modal matching Pembeli · Pesanan berhasil.png */}
      {createdOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[1px] flex items-center justify-center p-5">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 text-center shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-[#E8F5E9] flex items-center justify-center mx-auto">
              <div className="w-11 h-11 rounded-full bg-[#2E7D32] flex items-center justify-center text-white">
                <Check className="w-6 h-6 stroke-[3]" />
              </div>
            </div>

            <h2 className="text-[20px] font-extrabold text-[#14284B] mt-4">
              Pesanan berhasil dibuat!
            </h2>
            <p className="text-[13.5px] text-slate-600 mt-1.5 font-medium">
              {createdOrder.productTitle} × {createdOrder.quantity}
            </p>
            <p className="text-[12px] text-slate-400 mt-1">
              {createdOrder.shippingOption} · {createdOrder.paymentMethod}
            </p>
            <div className="text-[19px] font-extrabold text-[#F57C00] mt-2">
              {formatRupiah(createdOrder.totalPrice)}
            </div>
            <p className="text-[11.5px] text-[#689F38] font-semibold mt-1">
              Simulasi Escrow aktif · Status: {createdOrder.status}
            </p>

            <button
              type="button"
              onClick={onOrderDone}
              className="mt-5 w-full py-3.5 rounded-xl bg-[#14284B] hover:bg-[#0E1D38] text-white font-bold text-[14.5px] transition"
            >
              Kembali ke beranda
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
