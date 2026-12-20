import React, { useState } from 'react';
import type { PlantType } from '../types';

const SvgFallbackIcon: React.FC<{ type: PlantType; size: number }> = ({ type, size }) => {
  switch (type) {
    case 'sunflower':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64">
          <path d="M32 58 V36" stroke="#3b9b2d" strokeWidth="5" strokeLinecap="round" />
          <g transform="translate(32,26)">
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy="-17"
                rx="5"
                ry="8"
                fill="#ffc819"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="13" fill="#8a4e16" />
            <circle cx="-4" cy="-2" r="2" fill="#1e140b" />
            <circle cx="4" cy="-2" r="2" fill="#1e140b" />
            <path d="M-5 3 Q0 8 5 3" stroke="#1e140b" strokeWidth="2" fill="none" />
          </g>
        </svg>
      );
    case 'peashooter':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64">
          <path d="M30 58 Q26 42 30 30" stroke="#2f8f2a" strokeWidth="5" fill="none" />
          <ellipse cx="22" cy="54" rx="10" ry="5" fill="#47ba3a" />
          <ellipse cx="38" cy="54" rx="10" ry="5" fill="#47ba3a" />
          <rect x="34" y="19" width="18" height="14" rx="4" fill="#46b944" />
          <ellipse cx="51" cy="26" rx="3" ry="6" fill="#14381a" />
          <circle cx="28" cy="25" r="15" fill="#46b944" />
          <circle cx="33" cy="21" r="4" fill="#fff" />
          <circle cx="34" cy="21" r="2" fill="#111" />
        </svg>
      );
    case 'wallnut':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64">
          <ellipse cx="32" cy="34" rx="19" ry="23" fill="#b27a46" stroke="#754b23" strokeWidth="3" />
          <circle cx="25" cy="29" r="4.5" fill="#fff" />
          <circle cx="39" cy="29" r="4.5" fill="#fff" />
          <circle cx="26" cy="29" r="2.2" fill="#111" />
          <circle cx="40" cy="29" r="2.2" fill="#111" />
          <path d="M25 40 Q32 46 39 40" stroke="#4b2e12" strokeWidth="2.5" fill="none" />
        </svg>
      );
    case 'snowpea':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64">
          <path d="M30 58 Q26 42 30 30" stroke="#2f8f2a" strokeWidth="5" fill="none" />
          <polygon points="16,18 6,13 15,24" fill="#d1f6ff" />
          <polygon points="14,26 5,27 15,32" fill="#d1f6ff" />
          <rect x="34" y="19" width="18" height="14" rx="4" fill="#34b3e4" />
          <ellipse cx="51" cy="26" rx="3" ry="6" fill="#0d4b6e" />
          <circle cx="28" cy="25" r="15" fill="#34b3e4" />
          <circle cx="33" cy="21" r="4" fill="#fff" />
          <circle cx="34" cy="21" r="2" fill="#111" />
        </svg>
      );
    case 'repeater':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64">
          <path d="M30 58 Q26 42 30 30" stroke="#247a2d" strokeWidth="5" fill="none" />
          <ellipse cx="13" cy="21" rx="8" ry="4" fill="#247a2d" transform="rotate(-25 13 21)" />
          <ellipse cx="14" cy="30" rx="8" ry="4" fill="#247a2d" transform="rotate(25 14 30)" />
          <rect x="34" y="19" width="18" height="14" rx="4" fill="#2f9e3c" />
          <ellipse cx="51" cy="26" rx="3" ry="6" fill="#0e2c12" />
          <circle cx="28" cy="25" r="15" fill="#2f9e3c" />
          <circle cx="33" cy="21" r="4" fill="#fff" />
          <circle cx="34" cy="21" r="2" fill="#111" />
          <path d="M28 15 L38 18" stroke="#111" strokeWidth="2.5" />
        </svg>
      );
    case 'cherrybomb':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64">
          <path d="M21 34 Q32 10 43 34" stroke="#3b8a2a" strokeWidth="4" fill="none" />
          <circle cx="21" cy="40" r="13" fill="#e11d48" stroke="#881337" strokeWidth="2" />
          <circle cx="43" cy="40" r="13" fill="#e11d48" stroke="#881337" strokeWidth="2" />
          <circle cx="17" cy="39" r="2" fill="#111" />
          <circle cx="24" cy="39" r="2" fill="#111" />
          <circle cx="39" cy="39" r="2" fill="#111" />
          <circle cx="46" cy="39" r="2" fill="#111" />
        </svg>
      );
    case 'jalapeno':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64">
          <path d="M33 15 L39 7" stroke="#2e8b28" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="32" cy="36" rx="12" ry="22" fill="#ea4318" stroke="#9a1f0a" strokeWidth="2.5" />
          <circle cx="28" cy="30" r="2.5" fill="#ffe047" />
          <circle cx="36" cy="30" r="2.5" fill="#ffe047" />
        </svg>
      );
  }
};

export const PlantIcon: React.FC<{ type: PlantType; size?: number }> = ({ type, size = 54 }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <SvgFallbackIcon type={type} size={size} />;
  }

  return (
    <img
      src={`./sprites/plants/${type}.png`}
      alt={type}
      width={size}
      height={size}
      draggable={false}
      onError={() => setFailed(true)}
      style={{ objectFit: 'contain', display: 'block', pointerEvents: 'none' }}
    />
  );
};
