import React from 'react';

interface LogoProps {
  className?: string;
  showTagline?: boolean;
  compact?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = 'h-10 w-auto', showTagline = true, compact = false }) => {
  // If compact, crop viewBox around the text for optimal fit in headers
  const viewBox = compact ? '100 135 600 135' : '0 0 800 450';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      className={className}
      aria-label="ShowcaseTCG Logo"
    >
      <defs>
        {/* Dark Blue Background Gradient */}
        <linearGradient id="bg-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0a192f" />
          <stop offset="50%" stopColor="#071322" />
          <stop offset="100%" stopColor="#030a14" />
        </linearGradient>

        {/* Blue/Cyan Gradient for TCG */}
        <linearGradient id="tcg-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#80c6ff" />
          <stop offset="50%" stopColor="#4db8ff" />
          <stop offset="100%" stopColor="#33ccff" />
        </linearGradient>

        {/* Subtle Drop Shadow */}
        <filter id="soft-shadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#000000" floodOpacity="0.4" />
        </filter>
      </defs>

      {/* Main Logo Group (Centered) */}
      <g filter="url(#soft-shadow)">
        {/* Primary Brand Text */}
        <text
          x="400"
          y="220"
          textAnchor="middle"
          fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
          fontSize="72"
          fontWeight="600"
          letterSpacing="-0.5"
        >
          <tspan fill="#ffffff">Showcase</tspan>
          <tspan fill="url(#tcg-gradient)" fontWeight="700" dx="-10">
            TCG
          </tspan>
        </text>

        {/* Tagline Text */}
        {showTagline && (
          <text
            x="400"
            y="252"
            textAnchor="middle"
            fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
            fontSize="22"
            fontWeight="400"
            fill="#a0aec0"
            letterSpacing="0.5"
          >
            Showcase. Price. Sell.
          </text>
        )}
      </g>
    </svg>
  );
};
