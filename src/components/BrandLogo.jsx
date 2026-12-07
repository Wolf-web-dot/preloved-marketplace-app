import React from 'react';

export default function BrandLogo({ size = 'md', showText = true }) {
  const imgSize = size === 'lg' ? 'w-20 h-20' : size === 'sm' ? 'w-9 h-9' : 'w-16 h-16';
  return (
    <div className="flex flex-col items-center">
      <img
        src="/logo.png"
        alt="Preloved Hub Logo"
        className={`${imgSize} object-contain rounded-xl`}
      />
      {showText && (
        <div className="mt-1.5 text-center leading-none">
          <div className="text-[19px] font-extrabold tracking-tight text-[#14284B]">
            PRELOVED
          </div>
          <div className="text-[19px] font-extrabold tracking-tight text-[#F57C00]">
            HUB
          </div>
        </div>
      )}
    </div>
  );
}
