'use client';

import React from 'react';

/**
 * Fallback Studio-Lit Vector Placeholders matching the exact source proportions (`G.ring`, `G.box`)
 * so stone-to-box placement and `clip-path: inset(57.6% 0 0 0)` work cleanly before real
 * cutouts are placed in `/public/journey/`.
 */

export function RingHeroPlaceholder({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 2048 2048"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="pjRingHalo" cx="50%" cy="39%" r="32%">
          <stop offset="0%" stopColor="#fff7e2" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#e7cfa0" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#c9a45c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pjGoldBand" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f8e8c3" />
          <stop offset="35%" stopColor="#c9a45c" />
          <stop offset="70%" stopColor="#7a5b24" />
          <stop offset="100%" stopColor="#ebd39e" />
        </linearGradient>
        <linearGradient id="pjGoldInner" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#61471b" />
          <stop offset="50%" stopColor="#d8b46d" />
          <stop offset="100%" stopColor="#422f10" />
        </linearGradient>
        <linearGradient id="pjStone" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor="#f6e7c8" />
          <stop offset="80%" stopColor="#c9a45c" />
          <stop offset="100%" stopColor="#fff8ea" />
        </linearGradient>
      </defs>

      {/* Soft solitaire aura around stone (sx: 1013, sy: 800) */}
      <circle cx="1013" cy="800" r="460" fill="url(#pjRingHalo)" />

      {/* 18K PVD Gold Band (outer width ~1772 centered around 1013, spanning down for box fit) */}
      <g transform="translate(0, 60)">
        <ellipse
          cx="1018"
          cy="1275"
          rx="650"
          ry="520"
          stroke="url(#pjGoldBand)"
          strokeWidth="128"
          fill="none"
        />
        <ellipse
          cx="1018"
          cy="1275"
          rx="586"
          ry="456"
          stroke="url(#pjGoldInner)"
          strokeWidth="22"
          fill="none"
          opacity="0.85"
        />
        {/* Specular highlight rim */}
        <path
          d="M 420 1180 C 460 880, 690 770, 860 760"
          stroke="#fff6dc"
          strokeWidth="16"
          strokeLinecap="round"
          opacity="0.65"
        />
        <path
          d="M 1615 1180 C 1575 880, 1345 770, 1175 760"
          stroke="#fff6dc"
          strokeWidth="16"
          strokeLinecap="round"
          opacity="0.5"
        />
      </g>

      {/* Cathedral Shoulder Collar & Four-Prong Setting */}
      <path
        d="M 858 885 L 916 1020 L 1110 1020 L 1168 885 Z"
        fill="url(#pjGoldBand)"
        stroke="#fff3d2"
        strokeWidth="6"
      />
      <rect x="868" y="642" width="38" height="235" rx="18" transform="rotate(-12 887 760)" fill="url(#pjGoldBand)" />
      <rect x="1120" y="642" width="38" height="235" rx="18" transform="rotate(12 1139 760)" fill="url(#pjGoldBand)" />

      {/* Center Faceted Solitaire Gemstone pinned at (sx: 1013, sy: 800) */}
      <g transform="translate(1013, 800)">
        <polygon
          points="0,-245 190,-105 140,155 -140,155 -190,-105"
          fill="url(#pjStone)"
          stroke="#f9efd7"
          strokeWidth="8"
        />
        <polygon
          points="0,-165 115,-72 82,92 -82,92 -115,-72"
          fill="#ffffff"
          fillOpacity="0.65"
        />
        <line x1="0" y1="-245" x2="0" y2="155" stroke="#c9a45c" strokeWidth="4" strokeOpacity="0.45" />
        <line x1="-190" y1="-105" x2="190" y2="-105" stroke="#fff" strokeWidth="5" strokeOpacity="0.8" />
        <line x1="-115" y1="-72" x2="140" y2="155" stroke="#c9a45c" strokeWidth="3" strokeOpacity="0.4" />
        <line x1="115" y1="-72" x2="-140" y2="155" stroke="#c9a45c" strokeWidth="3" strokeOpacity="0.4" />
      </g>
    </svg>
  );
}

export function BoxOpenPlaceholder({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 2048 2048"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pjBoxShell" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#26201a" />
          <stop offset="50%" stopColor="#120f0c" />
          <stop offset="100%" stopColor="#080706" />
        </linearGradient>
        <linearGradient id="pjBoxGoldTrim" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8e6f34" />
          <stop offset="35%" stopColor="#e7cfa0" />
          <stop offset="65%" stopColor="#c9a45c" />
          <stop offset="100%" stopColor="#7a5b24" />
        </linearGradient>
        <radialGradient id="pjVelvetBack" cx="50%" cy="48%" r="52%">
          <stop offset="0%" stopColor="#251e18" />
          <stop offset="100%" stopColor="#0f0c09" />
        </radialGradient>
        <linearGradient id="pjVelvetCushion" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2a221a" />
          <stop offset="30%" stopColor="#1a1510" />
          <stop offset="100%" stopColor="#0c0a08" />
        </linearGradient>
      </defs>

      {/* Soft ambient floor shadow */}
      <ellipse cx="1024" cy="1835" rx="690" ry="96" fill="#000000" fillOpacity="0.28" />

      {/* Open Upright Lid (behind ring) */}
      <rect
        x="370"
        y="220"
        width="1308"
        height="970"
        rx="110"
        fill="url(#pjBoxShell)"
        stroke="url(#pjBoxGoldTrim)"
        strokeWidth="18"
      />
      <rect
        x="430"
        y="280"
        width="1188"
        height="850"
        rx="80"
        fill="url(#pjVelvetBack)"
        stroke="#c9a45c"
        strokeOpacity="0.28"
        strokeWidth="4"
      />

      {/* Inside silk lid crest */}
      <text
        x="1024"
        y="535"
        textAnchor="middle"
        fill="#c9a45c"
        fillOpacity="0.45"
        fontSize="44"
        letterSpacing="18"
        fontFamily="Georgia, serif"
      >
        SHREE
      </text>

      {/* Hinged Lower Case Body */}
      <path
        d="M 320 1120 C 320 1050, 380 1010, 460 1010 L 1588 1010 C 1668 1010, 1728 1050, 1728 1120 L 1690 1690 C 1682 1775, 1620 1820, 1530 1820 L 518 1820 C 428 1820, 366 1775, 358 1690 Z"
        fill="url(#pjBoxShell)"
        stroke="url(#pjBoxGoldTrim)"
        strokeWidth="16"
      />

      {/* Velvet Insert Well & Ring Cushion Slit centered around (1020, 1059) */}
      <rect
        x="430"
        y="1040"
        width="1188"
        height="610"
        rx="68"
        fill="url(#pjVelvetCushion)"
        stroke="#c9a45c"
        strokeOpacity="0.32"
        strokeWidth="5"
      />

      {/* Front Cushion Pocket (clipped by boxfront at 57.6% = y 1179.6px so it smoothly cradles lower ring arc!) */}
      <path
        d="M 430 1180 Q 1024 1180 1618 1180 L 1618 1610 Q 1024 1670 430 1610 Z"
        fill="#15110d"
        stroke="#c9a45c"
        strokeOpacity="0.22"
        strokeWidth="3"
      />

      {/* Brushed Gold Box Clasp Button */}
      <rect
        x="946"
        y="1675"
        width="156"
        height="48"
        rx="24"
        fill="url(#pjBoxGoldTrim)"
      />
    </svg>
  );
}
