import React from 'react';
import { BRAND_LOGO_PATH } from '../../data/translations';

interface BrandLogoProps {
  size?: number;
  className?: string;
  ring?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 44, className = '', ring = true }) => {
  return (
    <div
      style={{ width: size, height: size }}
      className={`shrink-0 rounded-full overflow-hidden bg-white ${
        ring ? 'ring-2 ring-[#D49B1A]/60 shadow-sm' : ''
      } ${className}`}
    >
      <img
        src={BRAND_LOGO_PATH}
        alt="East Travel & Tourism"
        referrerPolicy="no-referrer"
        className="w-full h-full object-contain p-0.5 select-none"
        draggable={false}
      />
    </div>
  );
};
