import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Capacitor } from '@capacitor/core';

import { auth } from './firebase/config';
import {
  subscribeUserProfile,
  subscribeProducts,
  subscribeSellerOffers,
  subscribeBuyerOffers,
  subscribeBuyerOrders,
  subscribeSellerOrders,
  subscribeUserChats,
  ensureChatRoom,
  updateUserRole,
  updateUserLocation,
  logoutUser,
} from './firebase/services';
import { getCurrentLocation } from './utils/location';

import LoginScreen from './screens/LoginScreen';
import RoleSelectScreen from './screens/RoleSelectScreen';
import RegisterScreen from './screens/RegisterScreen';
import BuyerHomeScreen from './screens/BuyerHomeScreen';
import RadiusFilterScreen from './screens/RadiusFilterScreen';
import ProductDetailScreen from './screens/ProductDetailScreen';
import CheckoutScreen from './screens/CheckoutScreen';
import SellerDashboardScreen from './screens/SellerDashboardScreen';
import UploadProductScreen from './screens/UploadProductScreen';
import SellSettingsScreen from './screens/SellSettingsScreen';
import UploadSuccessScreen from './screens/UploadSuccessScreen';

import OfferModal from './components/OfferModal';
import ChatModal from './components/ChatModal';
import BuyerAccountModal from './components/BuyerAccountModal';
import BuyerOrdersModal from './components/BuyerOrdersModal';
import KtpVerifyModal from './components/KtpVerifyModal';
import SellerAdDetailModal from './components/SellerAdDetailModal';
import BrandLogo from './components/BrandLogo';

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [authUid, setAuthUid] = useState(null);
  const [user, setUser] = useState(null);

  // Unauthenticated screens: login | role_select | register
  const [authScreen, setAuthScreen] = useState('login');
  const [registerRole, setRegisterRole] = useState('buyer');

  // Authenticated screens:
  // Buyer: buyer_home | radius_filter | product_detail | checkout
  // Seller: seller_dashboard | upload_product | sell_settings | upload_success
  const [screen, setScreen] = useState('buyer_home');

  // Live Firestore data
  const [products, setProducts] = useState([]);
  const [sellerOffers, setSellerOffers] = useState([]);
  const [buyerOffers, setBuyerOffers] = useState([]);
  const [buyerOrders, setBuyerOrders] = useState([]);
  const [sellerOrders, setSellerOrders] = useState([]);
  const [chats, setChats] = useState([]);

  // Navigation / selection state
  const [radiusKm, setRadiusKm] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [checkoutState, setCheckoutState] = useState(null);
  const [uploadDraft, setUploadDraft] = useState(null);
  const [publishedProduct, setPublishedProduct] = useState(null);

  // Modals
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [ordersModalTab, setOrdersModalTab] = useState(null); // null | 'orders' | 'chats'
  const [ktpModalOpen, setKtpModalOpen] = useState(false);
  const [activeChat, setActiveChat] = useState(null); // { chatId, peerName, productTitle, isPeerSeller }
  const [previewAdProduct, setPreviewAdProduct] = useState(null);

  // Configure native StatusBar on Android
  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
      StatusBar.setBackgroundColor({ color: '#14284B' }).catch(() => {});
    }
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        setAuthUid(fbUser.uid);
      } else {
        setAuthUid(null);
        setUser(null);
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, []);

  // Subscribe to current user profile & sync GPS location once
  useEffect(() => {
    if (!authUid) return undefined;
    let firstLoad = true;
    const unsub = subscribeUserProfile(authUid, (profile) => {
      if (profile) {
        setUser(profile);
        if (firstLoad) {
          firstLoad = false;
          setScreen(profile.role === 'seller' ? 'seller_dashboard' : 'buyer_home');
          setAuthReady(true);
          getCurrentLocation().then((loc) => {
            if (loc?.latitude && loc?.longitude) {
              updateUserLocation(authUid, loc).catch(() => {});
            }
          });
        }
      } else {
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, [authUid]);

  // Subscribe to real-time Firestore collections when logged in
  useEffect(() => {
    if (!authUid) return undefined;
    const unsubProducts = subscribeProducts(setProducts);
    const unsubSellerOffers = subscribeSellerOffers(authUid, setSellerOffers);
    const unsubBuyerOffers = subscribeBuyerOffers(authUid, setBuyerOffers);
    const unsubBuyerOrders = subscribeBuyerOrders(authUid, setBuyerOrders);
    const unsubSellerOrders = subscribeSellerOrders(authUid, setSellerOrders);
    const unsubChats = subscribeUserChats(authUid, setChats);

    return () => {
      unsubProducts();
      unsubSellerOffers();
      unsubBuyerOffers();
      unsubBuyerOrders();
      unsubSellerOrders();
      unsubChats();
    };
  }, [authUid]);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || null,
    [products, selectedProductId]
  );

  // Check if Buyer has an accepted offer for the currently viewed product
  const acceptedOfferForSelected = useMemo(() => {
    if (!selectedProduct || !authUid) return null;
    return (
      buyerOffers.find(
        (o) =>
          o.productId === selectedProduct.id &&
          o.buyerId === authUid &&
          o.status === 'accepted'
      ) || null
    );
  }, [buyerOffers, selectedProduct, authUid]);

  async function handleSwitchRole(newRole) {
    if (!user) return;
    setAccountModalOpen(false);
    await updateUserRole(user.uid, newRole);
    setScreen(newRole === 'seller' ? 'seller_dashboard' : 'buyer_home');
  }

  async function handleLogout() {
    setAccountModalOpen(false);
    setOrdersModalTab(null);
    setActiveChat(null);
    await logoutUser();
    setAuthScreen('login');
  }

  async function handleOpenChatWithSeller(product) {
    if (!user || !product) return;
    const chatId = await ensureChatRoom({ product, buyer: user });
    setActiveChat({
      chatId,
      peerName: product.sellerName,
      productTitle: product.title,
      isPeerSeller: true,
    });
  }

  function handleOpenExistingChat(chat, isPeerSeller) {
    setOrdersModalTab(null);
    setActiveChat({
      chatId: chat.id,
      peerName: isPeerSeller ? chat.sellerName : chat.buyerName,
      productTitle: chat.productTitle,
      isPeerSeller,
    });
  }

  // Loading splash while Firebase Auth initializes
  if (!authReady) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
        <BrandLogo size="lg" showText />
        <p className="text-[13px] text-slate-400 mt-4 animate-pulse">
          Menghubungkan ke Preloved Hub...
        </p>
      </div>
    );
  }

  // Unauthenticated Flow
  if (!user) {
    if (authScreen === 'role_select') {
      return (
        <RoleSelectScreen
          onBack={() => setAuthScreen('login')}
          onSelectRole={(role) => {
            setRegisterRole(role);
            setAuthScreen('register');
          }}
        />
      );
    }

    if (authScreen === 'register') {
      return (
        <RegisterScreen
          role={registerRole}
          onBack={() => setAuthScreen('role_select')}
          onRegisterSuccess={(profile) => {
            setUser(profile);
            setScreen(profile.role === 'seller' ? 'seller_dashboard' : 'buyer_home');
          }}
        />
      );
    }

    return (
      <LoginScreen
        onGoRegister={() => setAuthScreen('role_select')}
        onLoginSuccess={(profile) => {
          setUser(profile);
          setScreen(profile.role === 'seller' ? 'seller_dashboard' : 'buyer_home');
        }}
      />
    );
  }

  // Authenticated Screens
  let content = null;

  if (screen === 'radius_filter') {
    content = (
      <RadiusFilterScreen
        user={user}
        products={products}
        initialRadiusKm={radiusKm}
        onBack={() => setScreen('buyer_home')}
        onApply={(newRadius) => {
          setRadiusKm(newRadius);
          setScreen('buyer_home');
        }}
        onSelectProduct={(product) => {
          setSelectedProductId(product.id);
          setScreen('product_detail');
        }}
      />
    );
  } else if (screen === 'product_detail' && selectedProduct) {
    content = (
      <ProductDetailScreen
        product={selectedProduct}
        user={user}
        acceptedOffer={acceptedOfferForSelected}
        onBack={() => setScreen('buyer_home')}
        onBuyNow={(price, qty) => {
          setCheckoutState({
            product: selectedProduct,
            unitPrice: price,
            quantity: qty || 1,
          });
          setScreen('checkout');
        }}
        onOpenOffer={() => setOfferModalOpen(true)}
        onOpenChat={() => handleOpenChatWithSeller(selectedProduct)}
        onOpenOrders={() => setOrdersModalTab('orders')}
      />
    );
  } else if (screen === 'checkout' && checkoutState) {
    content = (
      <CheckoutScreen
        product={checkoutState.product}
        unitPrice={checkoutState.unitPrice}
        initialQuantity={checkoutState.quantity}
        user={user}
        onBack={() => setScreen('product_detail')}
        onOrderDone={() => {
          setCheckoutState(null);
          setScreen('buyer_home');
        }}
      />
    );
  } else if (screen === 'upload_product') {
    content = (
      <UploadProductScreen
        initialDraft={uploadDraft}
        onBack={() => setScreen('seller_dashboard')}
        onNext={(draft) => {
          setUploadDraft(draft);
          setScreen('sell_settings');
        }}
      />
    );
  } else if (screen === 'sell_settings' && uploadDraft) {
    content = (
      <SellSettingsScreen
        draft={uploadDraft}
        user={user}
        onBack={() => setScreen('upload_product')}
        onPublished={(created) => {
          setPublishedProduct(created);
          setUploadDraft(null);
          setScreen('upload_success');
        }}
      />
    );
  } else if (screen === 'upload_success' && publishedProduct) {
    content = (
      <UploadSuccessScreen
        product={publishedProduct}
        onViewAd={() => setPreviewAdProduct(publishedProduct)}
        onBackHome={() => {
          setPublishedProduct(null);
          setScreen('seller_dashboard');
        }}
      />
    );
  } else if (screen === 'seller_dashboard') {
    content = (
      <SellerDashboardScreen
        user={user}
        products={products}
        offers={sellerOffers}
        orders={sellerOrders}
        chats={chats}
        onStartUpload={() => {
          setUploadDraft(null);
          setScreen('upload_product');
        }}
        onViewAdDetail={(product) => setPreviewAdProduct(product)}
        onOpenChatRoom={(chat) => handleOpenExistingChat(chat, false)}
        onOpenKtpVerify={() => setKtpModalOpen(true)}
        onSwitchToBuyer={() => handleSwitchRole('buyer')}
        onLogout={handleLogout}
      />
    );
  } else {
    content = (
      <BuyerHomeScreen
        user={user}
        products={products}
        radiusKm={radiusKm}
        ordersCount={buyerOrders.length}
        chatsCount={chats.length}
        onOpenRadiusFilter={() => setScreen('radius_filter')}
        onOpenAccount={() => setAccountModalOpen(true)}
        onSelectProduct={(product) => {
          setSelectedProductId(product.id);
          setScreen('product_detail');
        }}
        onOpenOrders={() => setOrdersModalTab('orders')}
        onOpenChats={() => setOrdersModalTab('chats')}
      />
    );
  }

  return (
    <>
      {content}

      {/* Offer Modal (Pembeli · Offer.png) */}
      {offerModalOpen && selectedProduct && (
        <OfferModal
          product={selectedProduct}
          buyer={user}
          onClose={() => setOfferModalOpen(false)}
          onOfferAccepted={(offer) => {
            setOfferModalOpen(false);
            setCheckoutState({
              product: selectedProduct,
              unitPrice: offer.offerPrice,
              quantity: offer.quantity || 1,
            });
            setScreen('checkout');
          }}
        />
      )}

      {/* Real-time Chat Modal (Pembeli · Chat penjual.png) */}
      {activeChat && (
        <ChatModal
          chatId={activeChat.chatId}
          peerName={activeChat.peerName}
          productTitle={activeChat.productTitle}
          currentUser={user}
          isPeerSeller={activeChat.isPeerSeller}
          onClose={() => setActiveChat(null)}
        />
      )}

      {/* Buyer Account Modal (Pembeli · Akun.png) */}
      {accountModalOpen && (
        <BuyerAccountModal
          user={user}
          ordersCount={buyerOrders.length}
          chatsCount={chats.length}
          onSwitchToSeller={() => handleSwitchRole('seller')}
          onOpenKtpVerify={() => {
            setAccountModalOpen(false);
            setKtpModalOpen(true);
          }}
          onOpenOrders={() => {
            setAccountModalOpen(false);
            setOrdersModalTab('orders');
          }}
          onOpenChats={() => {
            setAccountModalOpen(false);
            setOrdersModalTab('chats');
          }}
          onLogout={handleLogout}
          onClose={() => setAccountModalOpen(false)}
        />
      )}

      {/* Buyer Orders & Chats Modal */}
      {ordersModalTab && (
        <BuyerOrdersModal
          initialTab={ordersModalTab}
          orders={buyerOrders}
          chats={chats}
          onOpenChatRoom={(chat) => handleOpenExistingChat(chat, true)}
          onClose={() => setOrdersModalTab(null)}
        />
      )}

      {/* KTP Verification Modal */}
      {ktpModalOpen && (
        <KtpVerifyModal
          user={user}
          onClose={() => setKtpModalOpen(false)}
        />
      )}

      {/* Seller Ad Detail Modal (Penjual · Detail iklan.png) */}
      {previewAdProduct && (
        <SellerAdDetailModal
          product={previewAdProduct}
          onClose={() => setPreviewAdProduct(null)}
        />
      )}
    </>
  );
}
