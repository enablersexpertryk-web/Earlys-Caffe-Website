import React, { useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import { isSafeHttpUrl } from '../utils/format';
import { getCategoryFallbackImage } from '../utils/categoryImages';
import { getBundledProductImage } from '../utils/productImages';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  categoryName?: string;
  sku?: string;
}

function isRenderableSrc(url?: string): boolean {
  if (!url) return false;
  if (url.startsWith('/') || url.startsWith('data:image/')) return true;
  return isSafeHttpUrl(url);
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  categoryName,
  sku,
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const skuImg = sku ? getBundledProductImage(sku) : undefined;
  const fallbackImg = skuImg || (categoryName ? getCategoryFallbackImage(categoryName) : undefined);
  const effectiveSrc = !failed && isRenderableSrc(src) ? src : fallbackImg;

  if (!effectiveSrc) {
    return (
      <div className={`flex flex-col items-center justify-center bg-slate-100 text-slate-400 p-4 text-center ${className}`}>
        <Package className="w-7 h-7 stroke-[1.5] mb-1.5" />
        {fallbackLabel && (
          <span className="text-xs font-medium text-slate-500 line-clamp-2 max-w-[160px]">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={effectiveSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => {
        if (!failed && src) setFailed(true);
      }}
      className={className}
    />
  );
};
