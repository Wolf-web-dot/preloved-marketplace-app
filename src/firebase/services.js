import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db } from './config';
import { DEFAULT_LOCATION } from '../utils/location';
import { ESCROW_ADMIN_FEE } from '../utils/format';

// ---------------------------------------------------------------------------
// Data normalizers (ensures seamless sync with existing Flutter Firestore docs)
// ---------------------------------------------------------------------------
export function normalizeUser(id, data = {}) {
  return {
    uid: id,
    name: data.name || data.displayName || data.fullName || 'Pengguna',
    email: data.email || '',
    role: (data.role || 'buyer').toLowerCase() === 'seller' ? 'seller' : 'buyer',
    birthDate: data.birthDate || data.dob || '',
    gender: data.gender || 'Laki-laki',
    address: data.address || '',
    areaName: data.areaName || data.locationName || DEFAULT_LOCATION.areaName,
    latitude: Number(data.latitude ?? data.lat ?? DEFAULT_LOCATION.latitude),
    longitude: Number(data.longitude ?? data.lng ?? DEFAULT_LOCATION.longitude),
    ktpBase64: data.ktpBase64 || data.ktpPhotoBase64 || '',
    isKtpVerified: Boolean(
      data.isKtpVerified ?? data.ktpVerified ?? data.isVerified ?? Boolean(data.ktpBase64 || data.ktpPhotoBase64)
    ),
    storeName: data.storeName || data.name || data.displayName || 'Toko Saya',
    createdAt: data.createdAt || null,
  };
}

export function normalizeProduct(id, data = {}) {
  const shippingRaw = data.shippingOptions || data.deliveryOptions || data.shipping;
  let shippingOptions = ['Ambil sendiri / COD'];
  if (Array.isArray(shippingRaw) && shippingRaw.length > 0) {
    shippingOptions = shippingRaw;
  } else if (typeof shippingRaw === 'string' && shippingRaw.trim()) {
    shippingOptions = [shippingRaw];
  }

  const pricingModeRaw = (data.pricingMode || data.priceType || (data.allowOffer === false ? 'fixed' : 'offer'))
    .toString()
    .toLowerCase();
  const pricingMode = pricingModeRaw.includes('fixed') ? 'fixed' : 'offer';

  const title = data.title || data.name || 'Barang Preloved';
  const imageBase64 = data.imageBase64 || data.photoBase64 || '';
  const imageUrl = data.imageUrl || data.photoUrl || '';

  // Infer preset if no custom image is provided
  let imagePreset = data.imagePreset || data.sampleImage || data.preset || null;
  if (!imagePreset && !imageBase64 && !imageUrl) {
    const lower = title.toLowerCase();
    if (lower.includes('sofa')) imagePreset = 'sofa';
    else if (lower.includes('monitor') || lower.includes('tv') || lower.includes('layar')) imagePreset = 'monitor';
    else if (lower.includes('meja')) imagePreset = 'meja';
    else if (lower.includes('kipas')) imagePreset = 'kipas';
    else if (lower.includes('rice') || lower.includes('cooker') || lower.includes('panci')) imagePreset = 'rice_cooker';
    else if (lower.includes('kursi')) imagePreset = 'kursi';
    else imagePreset = 'sofa';
  }

  return {
    id,
    title,
    description: data.description || 'Kondisi bagus, siap pakai.',
    category: data.category || 'Perabot',
    price: Number(data.price) || 0,
    pricingMode,
    minAutoAcceptPrice:
      data.minAutoAcceptPrice != null && data.minAutoAcceptPrice !== ''
        ? Number(data.minAutoAcceptPrice)
        : null,
    allowManualNegotiation: data.allowManualNegotiation !== false,
    isUrgent: Boolean(data.isUrgent ?? data.urgent ?? false),
    shippingOptions,
    imageBase64,
    imageUrl,
    imagePreset,
    sellerId: data.sellerId || data.ownerId || '',
    sellerName: data.sellerName || data.storeName || 'Penjual Preloved',
    sellerVerified: Boolean(data.sellerVerified ?? data.isKtpVerified ?? false),
    latitude: Number(data.latitude ?? data.lat ?? DEFAULT_LOCATION.latitude),
    longitude: Number(data.longitude ?? data.lng ?? DEFAULT_LOCATION.longitude),
    areaName: data.areaName || data.locationName || DEFAULT_LOCATION.areaName,
    status: (data.status || 'active').toLowerCase(),
    createdAt: data.createdAt || null,
  };
}

// ---------------------------------------------------------------------------
// Auth & User Profile
// ---------------------------------------------------------------------------
export async function registerUser({
  name,
  email,
  password,
  role,
  birthDate,
  gender,
  address,
  ktpBase64,
  location,
}) {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(cred.user, { displayName: name.trim() });

  const loc = location || DEFAULT_LOCATION;
  const userDoc = {
    uid: cred.user.uid,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    role: role === 'seller' ? 'seller' : 'buyer',
    birthDate: birthDate || '',
    gender: gender || 'Laki-laki',
    address: address?.trim() || '',
    areaName: loc.areaName || DEFAULT_LOCATION.areaName,
    latitude: loc.latitude ?? DEFAULT_LOCATION.latitude,
    longitude: loc.longitude ?? DEFAULT_LOCATION.longitude,
    ktpBase64: ktpBase64 || '',
    isKtpVerified: Boolean(ktpBase64),
    storeName: name.trim(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(doc(db, 'users', cred.user.uid), userDoc, { merge: true });
  return normalizeUser(cred.user.uid, userDoc);
}

export async function loginUser(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  const snap = await getDoc(doc(db, 'users', cred.user.uid));
  if (snap.exists()) {
    return normalizeUser(cred.user.uid, snap.data());
  }
  const fallback = {
    uid: cred.user.uid,
    name: cred.user.displayName || email.split('@')[0],
    email: cred.user.email || email,
    role: 'buyer',
    address: '',
    areaName: DEFAULT_LOCATION.areaName,
    latitude: DEFAULT_LOCATION.latitude,
    longitude: DEFAULT_LOCATION.longitude,
    isKtpVerified: false,
    storeName: cred.user.displayName || 'Toko Saya',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await setDoc(doc(db, 'users', cred.user.uid), fallback, { merge: true });
  return normalizeUser(cred.user.uid, fallback);
}

export async function loginDemoAccount(role) {
  const isSeller = role === 'seller';
  const email = isSeller ? 'demo.seller@prelovedhub.id' : 'demo.buyer@prelovedhub.id';
  const password = 'PrelovedDemo123!';
  const name = isSeller ? 'Toko Rina Furniture' : 'Budi Pembeli';
  const address = isSeller
    ? 'Jl. Siwalankerto VIII No. 12, Wonocolo, Surabaya'
    : 'Jl. Siwalankerto V No. 1, Wonocolo, Surabaya';

  try {
    const profile = await loginUser(email, password);
    if (profile.role !== role) {
      await updateUserRole(profile.uid, role);
      return { ...profile, role };
    }
    return profile;
  } catch (err) {
    if (
      err?.code === 'auth/user-not-found' ||
      err?.code === 'auth/invalid-credential' ||
      err?.code === 'auth/invalid-login-credentials'
    ) {
      return registerUser({
        name,
        email,
        password,
        role,
        birthDate: '2001-05-14',
        gender: isSeller ? 'Perempuan' : 'Laki-laki',
        address,
        ktpBase64: '',
        location: isSeller
          ? { latitude: -7.3365, longitude: 112.7392, areaName: 'Siwalankerto, Surabaya' }
          : DEFAULT_LOCATION,
      });
    }
    throw err;
  }
}

export async function logoutUser() {
  await signOut(auth);
}

export function subscribeUserProfile(uid, callback) {
  return onSnapshot(doc(db, 'users', uid), (snap) => {
    if (snap.exists()) {
      callback(normalizeUser(snap.id, snap.data()));
    } else {
      callback(null);
    }
  });
}

export async function updateUserRole(uid, role) {
  await setDoc(
    doc(db, 'users', uid),
    {
      role: role === 'seller' ? 'seller' : 'buyer',
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function updateUserLocation(uid, location) {
  await setDoc(
    doc(db, 'users', uid),
    {
      latitude: location.latitude,
      longitude: location.longitude,
      areaName: location.areaName,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function submitKtpVerification(uid, ktpBase64, extraFields = {}) {
  await setDoc(
    doc(db, 'users', uid),
    {
      ...extraFields,
      ktpBase64,
      isKtpVerified: true,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------
export function subscribeProducts(callback) {
  const q = query(collection(db, 'products'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => normalizeProduct(d.id, d.data()));
      // Sort: Urgent first, then newest first
      list.sort((a, b) => {
        if (a.isUrgent !== b.isUrgent) return a.isUrgent ? -1 : 1;
        const tA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const tB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return tB - tA;
      });
      callback(list);
    },
    (err) => {
      console.error('subscribeProducts error:', err);
      callback([]);
    }
  );
}

export async function createProduct(productData, seller) {
  const docData = {
    title: productData.title.trim(),
    description: productData.description?.trim() || 'Kondisi bagus, siap pakai.',
    category: productData.category || 'Perabot',
    price: Number(productData.price) || 0,
    pricingMode: productData.pricingMode === 'fixed' ? 'fixed' : 'offer',
    minAutoAcceptPrice:
      productData.pricingMode === 'offer' && productData.minAutoAcceptPrice > 0
        ? Number(productData.minAutoAcceptPrice)
        : null,
    allowManualNegotiation: productData.allowManualNegotiation !== false,
    isUrgent: Boolean(productData.isUrgent),
    shippingOptions:
      productData.shippingOptions?.length > 0
        ? productData.shippingOptions
        : ['Ambil sendiri / COD'],
    imageBase64: productData.imageBase64 || '',
    imagePreset: productData.imagePreset || null,
    imageUrl: '',
    sellerId: seller.uid,
    sellerName: seller.storeName || seller.name || 'Toko Saya',
    sellerVerified: Boolean(seller.isKtpVerified),
    latitude: seller.latitude ?? DEFAULT_LOCATION.latitude,
    longitude: seller.longitude ?? DEFAULT_LOCATION.longitude,
    areaName: seller.areaName || DEFAULT_LOCATION.areaName,
    status: 'active',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const ref = await addDoc(collection(db, 'products'), docData);
  return normalizeProduct(ref.id, { ...docData, createdAt: { toMillis: () => Date.now() } });
}

export async function toggleProductUrgent(productId, isUrgent) {
  await updateDoc(doc(db, 'products', productId), {
    isUrgent: Boolean(isUrgent),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteProduct(productId) {
  await deleteDoc(doc(db, 'products', productId));
}

// ---------------------------------------------------------------------------
// Offers (Client-side Auto-Accept using Firestore runTransaction - Zero Cloud Functions!)
// ---------------------------------------------------------------------------
export async function submitOfferTransaction({ productId, buyer, offerPrice, quantity = 1 }) {
  const productRef = doc(db, 'products', productId);
  const newOfferRef = doc(collection(db, 'offers'));

  const result = await runTransaction(db, async (tx) => {
    const productSnap = await tx.get(productRef);
    if (!productSnap.exists()) {
      throw new Error('Produk tidak ditemukan atau sudah dihapus.');
    }

    const product = normalizeProduct(productSnap.id, productSnap.data());
    if (product.status !== 'active') {
      throw new Error('Maaf, produk ini sudah terjual atau dipesan.');
    }
    if (product.pricingMode === 'fixed') {
      throw new Error('Produk ini menggunakan harga pas (Fixed Price).');
    }

    const numericOffer = Number(offerPrice) || 0;
    if (numericOffer <= 0) {
      throw new Error('Masukkan harga tawaran yang valid.');
    }

    let status = 'pending';
    let responseMessage = 'Tawaran terkirim! Menunggu konfirmasi penjual.';

    if (product.minAutoAcceptPrice && product.minAutoAcceptPrice > 0) {
      if (numericOffer >= product.minAutoAcceptPrice) {
        status = 'accepted';
        responseMessage =
          'Selamat! Tawaran Anda memenuhi batas auto-accept dan langsung diterima. Lanjutkan ke Checkout.';
      } else if (product.allowManualNegotiation) {
        status = 'pending';
        responseMessage =
          'Tawaran di bawah harga auto-accept, namun telah dikirim ke penjual untuk ditinjau.';
      } else {
        status = 'rejected';
        responseMessage =
          'Maaf, tawaran Anda di bawah batas harga dasar penjual dan ditolak otomatis. Coba naikkan tawaran Anda.';
      }
    } else if (numericOffer >= product.price) {
      status = 'accepted';
      responseMessage = 'Tawaran Anda sesuai harga produk dan langsung diterima!';
    }

    const offerDoc = {
      productId: product.id,
      productTitle: product.title,
      productPrice: product.price,
      sellerId: product.sellerId,
      sellerName: product.sellerName,
      buyerId: buyer.uid,
      buyerName: buyer.name || 'Pembeli',
      quantity: Number(quantity) || 1,
      offerPrice: numericOffer,
      status,
      responseMessage,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    tx.set(newOfferRef, offerDoc);
    return { id: newOfferRef.id, ...offerDoc };
  });

  return result;
}

export function subscribeSellerOffers(sellerId, callback) {
  const q = query(collection(db, 'offers'), where('sellerId', '==', sellerId));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => {
        const tA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const tB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return tB - tA;
      });
      callback(list);
    },
    (err) => {
      console.error('subscribeSellerOffers error:', err);
      callback([]);
    }
  );
}

export function subscribeBuyerOffers(buyerId, callback) {
  const q = query(collection(db, 'offers'), where('buyerId', '==', buyerId));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => {
        const tA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const tB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return tB - tA;
      });
      callback(list);
    },
    (err) => {
      console.error('subscribeBuyerOffers error:', err);
      callback([]);
    }
  );
}

export async function respondToOffer(offerId, status) {
  const responseMessage =
    status === 'accepted'
      ? 'Penjual menerima tawaran Anda! Silakan lanjut ke Checkout.'
      : 'Maaf, penjual menolak tawaran ini.';
  await updateDoc(doc(db, 'offers', offerId), {
    status,
    responseMessage,
    updatedAt: serverTimestamp(),
  });
}

// ---------------------------------------------------------------------------
// Real-Time Two-Way Chat: chats/{chatId}/messages
// ---------------------------------------------------------------------------
export function buildChatId(productId, buyerId) {
  return `${productId}_${buyerId}`;
}

export async function ensureChatRoom({ product, buyer }) {
  const chatId = buildChatId(product.id, buyer.uid);
  const chatRef = doc(db, 'chats', chatId);
  const snap = await getDoc(chatRef);
  if (!snap.exists()) {
    await setDoc(chatRef, {
      productId: product.id,
      productTitle: product.title,
      buyerId: buyer.uid,
      buyerName: buyer.name || 'Pembeli',
      sellerId: product.sellerId,
      sellerName: product.sellerName || 'Penjual',
      participants: [buyer.uid, product.sellerId],
      lastMessage: '',
      lastMessageAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  return chatId;
}

export function subscribeMessages(chatId, callback) {
  const q = query(
    collection(db, 'chats', chatId, 'messages'),
    orderBy('createdAt', 'asc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      callback(list);
    },
    (err) => {
      console.error('subscribeMessages error:', err);
      callback([]);
    }
  );
}

export async function sendChatMessage(chatId, sender, text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  await addDoc(collection(db, 'chats', chatId, 'messages'), {
    senderId: sender.uid,
    senderName: sender.name || 'Pengguna',
    text: trimmed,
    createdAt: serverTimestamp(),
  });

  await setDoc(
    doc(db, 'chats', chatId),
    {
      lastMessage: trimmed,
      lastMessageAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export function subscribeUserChats(uid, callback) {
  const q = query(
    collection(db, 'chats'),
    where('participants', 'array-contains', uid)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => {
        const tA = a.lastMessageAt?.toMillis ? a.lastMessageAt.toMillis() : 0;
        const tB = b.lastMessageAt?.toMillis ? b.lastMessageAt.toMillis() : 0;
        return tB - tA;
      });
      callback(list);
    },
    (err) => {
      console.error('subscribeUserChats error:', err);
      callback([]);
    }
  );
}

// ---------------------------------------------------------------------------
// Synchronized Orders & Simulated Escrow
// ---------------------------------------------------------------------------
export async function createOrderTransaction({
  product,
  buyer,
  buyerAddress,
  quantity = 1,
  unitPrice,
  shippingOption,
  paymentMethod,
}) {
  const productRef = doc(db, 'products', product.id);
  const newOrderRef = doc(collection(db, 'orders'));

  const finalUnitPrice = Number(unitPrice ?? product.price) || 0;
  const qty = Math.max(1, Number(quantity) || 1);
  const adminFee = ESCROW_ADMIN_FEE;
  const totalPrice = finalUnitPrice * qty + adminFee;

  const orderResult = await runTransaction(db, async (tx) => {
    const productSnap = await tx.get(productRef);
    if (!productSnap.exists()) {
      throw new Error('Produk tidak ditemukan.');
    }
    const latest = normalizeProduct(productSnap.id, productSnap.data());
    if (latest.status !== 'active') {
      throw new Error('Maaf, barang ini baru saja dipesan atau terjual.');
    }

    const orderDoc = {
      productId: latest.id,
      productTitle: latest.title,
      productImageBase64: latest.imageBase64 || '',
      productImagePreset: latest.imagePreset || null,
      productImageUrl: latest.imageUrl || '',
      sellerId: latest.sellerId,
      sellerName: latest.sellerName,
      buyerId: buyer.uid,
      buyerName: buyer.name || 'Pembeli',
      buyerAddress: buyerAddress?.trim() || buyer.address || 'Siwalankerto, Surabaya',
      quantity: qty,
      unitPrice: finalUnitPrice,
      adminFee,
      totalPrice,
      shippingOption: shippingOption || 'Ambil sendiri / COD',
      paymentMethod: paymentMethod || 'QRIS',
      escrowStatus: 'Dana Ditahan (Escrow)',
      status: 'Menunggu COD',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    tx.set(newOrderRef, orderDoc);
    tx.update(productRef, {
      status: 'reserved',
      updatedAt: serverTimestamp(),
    });

    return { id: newOrderRef.id, ...orderDoc };
  });

  return orderResult;
}

export function subscribeBuyerOrders(buyerId, callback) {
  const q = query(collection(db, 'orders'), where('buyerId', '==', buyerId));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => {
        const tA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const tB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return tB - tA;
      });
      callback(list);
    },
    (err) => {
      console.error('subscribeBuyerOrders error:', err);
      callback([]);
    }
  );
}

export function subscribeSellerOrders(sellerId, callback) {
  const q = query(collection(db, 'orders'), where('sellerId', '==', sellerId));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => {
        const tA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const tB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return tB - tA;
      });
      callback(list);
    },
    (err) => {
      console.error('subscribeSellerOrders error:', err);
      callback([]);
    }
  );
}

export async function updateOrderStatus(orderId, productId, newStatus) {
  const escrowStatus =
    newStatus === 'Selesai'
      ? 'Dana Dilepas ke Penjual'
      : 'Dana Ditahan (Escrow)';

  await updateDoc(doc(db, 'orders', orderId), {
    status: newStatus,
    escrowStatus,
    updatedAt: serverTimestamp(),
  });

  if (productId && (newStatus === 'Barang Diterima' || newStatus === 'Selesai')) {
    try {
      await updateDoc(doc(db, 'products', productId), {
        status: 'sold',
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Ignore if product already deleted
    }
  }
}
