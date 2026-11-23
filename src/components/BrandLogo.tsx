import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';

export const BRAND_LOGO_URL =
  '/assets/aistudio/Gemini_Generated_Image_xptxgmxptxgmxptx_e061e349.jpeg';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'w-6 h-6 rounded-md',
  md: 'w-9 h-9 rounded-lg',
  lg: 'w-11 h-11 rounded-xl',
  xl: 'w-14 h-14 rounded-2xl'
};

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'lg', className = '' }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`${SIZE_CLASSES[size]} bg-white border border-blue-200/80 dark:border-slate-700 shadow-sm overflow-hidden flex items-center justify-center shrink-0 ${className}`}
    >
      {!imgError ? (
        <img
          src={BRAND_LOGO_URL}
          alt="Net Zen Bd Logo"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-center scale-[1.1]"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white">
          <ShieldCheck className="w-1/2 h-1/2" />
        </div>
      )}
    </div>
  );
};
