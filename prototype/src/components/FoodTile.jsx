import React, { useState, useEffect } from 'react';
import { resolveImage, assetUrl } from '../data/media.js';

/**
 * Real photography tile for restaurants, dishes, categories, and venues.
 * Uses Swiggy CDN assets with automatic fallback to bundled local photos.
 */
export default function FoodTile({
  seed,
  hue = 28,
  size = 96,
  radius = 12,
  style,
  round = false,
  src: explicitSrc,
  alt = '',
  contain = false,
}) {
  const resolved = resolveImage(seed);
  const initialSrc = assetUrl(explicitSrc) || resolved.src;
  const [imgSrc, setImgSrc] = useState(initialSrc);

  useEffect(() => {
    setImgSrc(assetUrl(explicitSrc) || resolveImage(seed).src);
  }, [seed, explicitSrc]);

  return (
    <div
      className="ftile"
      style={{
        width: size,
        height: size,
        borderRadius: round ? '50%' : radius,
        background: `hsl(${hue} 45% 94%)`,
        ...style,
      }}
    >
      <img
        src={imgSrc}
        alt={alt}
        loading="eager"
        decoding="async"
        onError={() => {
          if (imgSrc !== resolved.fallback) setImgSrc(resolved.fallback);
        }}
        style={{
          width: '100%',
          height: '100%',
          objectFit: contain ? 'contain' : 'cover',
          display: 'block',
        }}
      />
    </div>
  );
}

/** Instamart product / category tile with real grocery imagery and crisp framing. */
export function PackTile({ seed, hue = 30, size = 72, style, src: explicitSrc, contain = false }) {
  const resolved = resolveImage(seed);
  const fallbackGrocery = assetUrl('/images/grocery.png');
  const isImSeed = String(seed).startsWith('ic-') || String(seed).startsWith('im-');
  const initialSrc = assetUrl(explicitSrc) || (isImSeed ? resolved.src : fallbackGrocery);
  const [imgSrc, setImgSrc] = useState(initialSrc);

  useEffect(() => {
    const next = assetUrl(explicitSrc) || (isImSeed ? resolveImage(seed).src : fallbackGrocery);
    setImgSrc(next);
  }, [seed, explicitSrc, fallbackGrocery, isImSeed]);

  return (
    <div
      className="ftile"
      style={{
        width: size,
        height: size,
        borderRadius: 12,
        background: `hsl(${hue} 35% 96%)`,
        ...style,
      }}
    >
      <img
        src={imgSrc}
        alt=""
        loading="eager"
        decoding="async"
        onError={() => {
          if (imgSrc !== fallbackGrocery) setImgSrc(fallbackGrocery);
        }}
        style={{
          width: '100%',
          height: '100%',
          objectFit: contain ? 'contain' : 'cover',
          display: 'block',
        }}
      />
    </div>
  );
}
