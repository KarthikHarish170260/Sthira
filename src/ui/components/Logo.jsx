import React from 'react';

/**
 * @component Logo
 * @description Sthira geometric emblem combining human stability posture
 * and discrete mathematics graph vertices with cyan and emerald gradient.
 */
export default function Logo({ size = 28, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 256 256"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
      aria-label="Sthira Logo"
    >
      <defs>
        <linearGradient id="sthira-bg" x1="0" y1="0" x2="256" y2="256" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#070a0f" />
        </linearGradient>

        <linearGradient id="sthira-bone-grad" x1="64" y1="56" x2="192" y2="224" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="50%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>

        <linearGradient id="sthira-border" x1="0" y1="0" x2="256" y2="256" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0.4" />
        </linearGradient>

        <filter id="sthira-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Rounded Container */}
      <rect
        x="8"
        y="8"
        width="240"
        height="240"
        rx="48"
        fill="url(#sthira-bg)"
        stroke="url(#sthira-border)"
        strokeWidth="4"
      />

      {/* Automaton Discrete State Ring */}
      <circle
        cx="128"
        cy="132"
        r="34"
        stroke="#8b5cf6"
        strokeWidth="2.5"
        strokeDasharray="4 4"
        strokeOpacity="0.7"
      />

      {/* Skeleton Bones (Cyan/Emerald Gradient) */}
      <g stroke="url(#sthira-bone-grad)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" filter="url(#sthira-glow)">
        {/* Upper Body */}
        <line x1="86" y1="92" x2="170" y2="92" />
        <line x1="128" y1="70" x2="128" y2="132" />
        <line x1="86" y1="92" x2="128" y2="132" />
        <line x1="170" y1="92" x2="128" y2="132" />

        {/* Athletic Stable Stance Legs */}
        <line x1="128" y1="132" x2="76" y2="184" />
        <line x1="128" y1="132" x2="180" y2="184" />
        <line x1="76" y1="184" x2="64" y2="224" />
        <line x1="180" y1="184" x2="192" y2="224" />
      </g>

      {/* Head Node */}
      <circle cx="128" cy="56" r="14" fill="#10b981" />
      <circle cx="128" cy="56" r="8" fill="#ffffff" fillOpacity="0.9" />

      {/* Keypoint Joint Nodes */}
      <g fill="#f59e0b" stroke="#ffffff" strokeWidth="2.5">
        <circle cx="86" cy="92" r="7" />
        <circle cx="170" cy="92" r="7" />
        <circle cx="128" cy="132" r="7" />
        <circle cx="76" cy="184" r="7" />
        <circle cx="180" cy="184" r="7" />
        <circle cx="64" cy="224" r="6" />
        <circle cx="192" cy="224" r="6" />
      </g>
    </svg>
  );
}
