import React, { useState } from 'react';
import { DEFAULT_LOGO_IMAGE } from '../types';
import { isSafeHttpUrl } from '../utils/format';

interface EarlesLogoProps {
  src?: string;
  size?: number;
  className?: string;
  alt?: string;
}

export const EarlesLogo: React.FC<EarlesLogoProps> = ({
  src,
  size = 44,
  className = '',
  alt = "Earle's Cafe logo",
}) => {
  const [failed, setFailed] = useState(false);
  const resolved = src && isSafeHttpUrl(src) ? src : DEFAULT_LOGO_IMAGE;

  if (failed) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded-full bg-[#003B2B] border border-[#D4AF37] flex items-center justify-center shrink-0 select-none ${className}`}
        aria-label={alt}
      >
        <span className="font-serif-display font-bold text-[#FFFDF7] leading-none" style={{ fontSize: Math.max(12, size * 0.45) }}>
          E
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={{ width: size, height: size }}
      className={`rounded-full object-cover border border-[#D4AF37]/80 shrink-0 bg-[#003B2B] ${className}`}
    />
  );
};
