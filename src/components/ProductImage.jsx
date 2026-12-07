import React from 'react';

const PRESET_STYLES = {
  sofa: {
    bg: 'linear-gradient(135deg, #1E3A6B 0%, #3B66A8 100%)',
    label: 'Sofa',
  },
  monitor: {
    bg: 'linear-gradient(135deg, #0D7A5F 0%, #2EC486 100%)',
    label: 'Monitor',
  },
  meja: {
    bg: 'linear-gradient(135deg, #9A4A00 0%, #D97706 100%)',
    label: 'Meja',
  },
  kipas: {
    bg: 'linear-gradient(135deg, #0E7490 0%, #22D3EE 100%)',
    label: 'Kipas',
  },
  rice_cooker: {
    bg: 'linear-gradient(135deg, #9F1239 0%, #F472B6 100%)',
    label: 'Rice Cooker',
  },
  kursi: {
    bg: 'linear-gradient(135deg, #7C3AED 0%, #A78BFA 100%)',
    label: 'Kursi',
  },
  kursi_orange: {
    bg: 'linear-gradient(135deg, #C2410C 0%, #F97316 100%)',
    label: 'Kursi',
  },
};

function PresetIllustration({ preset }) {
  switch (preset) {
    case 'monitor':
      return (
        <svg viewBox="0 0 120 90" className="w-3/4 h-3/4 drop-shadow-sm">
          <rect x="14" y="10" width="92" height="60" rx="8" fill="#FFFFFF" />
          <rect x="22" y="18" width="76" height="44" rx="4" fill="#CBD5E1" />
          <rect x="52" y="70" width="16" height="10" fill="#FFFFFF" />
          <rect x="38" y="78" width="44" height="5" rx="2.5" fill="#FFFFFF" />
        </svg>
      );
    case 'meja':
      return (
        <svg viewBox="0 0 120 90" className="w-3/4 h-3/4 drop-shadow-sm">
          <rect x="28" y="24" width="28" height="12" rx="2" fill="#E2E8F0" />
          <rect x="12" y="36" width="96" height="9" rx="3" fill="#FFFFFF" />
          <rect x="20" y="45" width="8" height="34" rx="2" fill="#FFFFFF" />
          <rect x="92" y="45" width="8" height="34" rx="2" fill="#FFFFFF" />
          <rect x="64" y="45" width="26" height="20" rx="2" fill="#E2E8F0" />
        </svg>
      );
    case 'kipas':
      return (
        <svg viewBox="0 0 120 90" className="w-3/4 h-3/4 drop-shadow-sm">
          <circle cx="60" cy="36" r="24" fill="none" stroke="#FFFFFF" strokeWidth="6" />
          <circle cx="60" cy="36" r="6" fill="#FFFFFF" />
          <line x1="60" y1="36" x2="60" y2="16" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
          <line x1="60" y1="36" x2="43" y2="47" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
          <line x1="60" y1="36" x2="77" y2="47" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
          <rect x="56" y="60" width="8" height="18" fill="#FFFFFF" />
          <rect x="38" y="76" width="44" height="6" rx="3" fill="#FFFFFF" />
        </svg>
      );
    case 'rice_cooker':
      return (
        <svg viewBox="0 0 120 90" className="w-3/4 h-3/4 drop-shadow-sm">
          <rect x="14" y="42" width="12" height="5" rx="2.5" fill="#FFFFFF" />
          <rect x="94" y="42" width="12" height="5" rx="2.5" fill="#FFFFFF" />
          <path d="M28 30 H92 V64 C92 72 84 78 74 78 H46 C36 78 28 72 28 64 Z" fill="#FFF1F2" />
          <ellipse cx="60" cy="30" rx="32" ry="8" fill="#FFFFFF" />
        </svg>
      );
    case 'kursi':
    case 'kursi_orange':
      return (
        <svg viewBox="0 0 120 90" className="w-3/4 h-3/4 drop-shadow-sm">
          <rect x="36" y="14" width="48" height="36" rx="8" fill="#FFFFFF" />
          <rect x="30" y="48" width="60" height="14" rx="4" fill="#F1F5F9" />
          <rect x="36" y="62" width="8" height="18" rx="2" fill="#FFFFFF" />
          <rect x="76" y="62" width="8" height="18" rx="2" fill="#FFFFFF" />
        </svg>
      );
    case 'sofa':
    default:
      return (
        <svg viewBox="0 0 120 90" className="w-4/5 h-4/5 drop-shadow-sm">
          <rect x="22" y="22" width="76" height="34" rx="10" fill="#E2E8F0" />
          <rect x="20" y="38" width="80" height="26" rx="6" fill="#FFFFFF" />
          <rect x="10" y="34" width="16" height="32" rx="7" fill="#FFFFFF" />
          <rect x="94" y="34" width="16" height="32" rx="7" fill="#FFFFFF" />
          <rect x="22" y="64" width="7" height="10" rx="2" fill="#FFFFFF" />
          <rect x="91" y="64" width="7" height="10" rx="2" fill="#FFFFFF" />
        </svg>
      );
  }
}

export default function ProductImage({
  imageBase64,
  imageUrl,
  imagePreset = 'sofa',
  alt = 'Produk',
  className = 'w-full h-36',
  rounded = 'rounded-t-2xl',
}) {
  const src = imageBase64 || imageUrl;

  if (src) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${rounded} ${className}`}>
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  const style = PRESET_STYLES[imagePreset] || PRESET_STYLES.sofa;

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center ${rounded} ${className}`}
      style={{ background: style.bg }}
    >
      <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full bg-white/10 pointer-events-none" />
      <PresetIllustration preset={imagePreset} />
    </div>
  );
}
