import React, { useState } from 'react';
import type { WorkItem } from '../utils/portfolioLogic';

interface WorkArtFrameProps {
  work: WorkItem;
  className?: string;
  animate?: boolean;
  showLabel?: boolean;
}

/**
 * Renders generated high-res artwork when present (with resilient fallback),
 * or a bespoke brutalist geometric SVG motion poster for secondary archive items.
 */
export const WorkArtFrame: React.FC<WorkArtFrameProps> = ({
  work,
  className = '',
  animate = false,
  showLabel = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (work.image && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#E3E3E3] ${className}`}>
        <img
          src={work.image}
          alt={work.title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`h-full w-full object-cover ${animate ? 'gc-reel-drift' : ''}`}
        />
      </div>
    );
  }

  const { bg, fg, accent, secondary, pattern } = work.visual;
  const monogram = work.title
    .replace(/[^A-Za-z0-9]/g, '')
    .slice(0, 3)
    .toUpperCase();

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{ backgroundColor: bg, color: fg }}
    >
      <svg
        viewBox="0 0 800 450"
        preserveAspectRatio="xMidYMid slice"
        className={`h-full w-full ${animate ? 'gc-reel-drift' : ''}`}
        aria-hidden="true"
      >
        <rect width="800" height="450" fill={bg} />
        {pattern === 'blocks' && (
          <>
            <rect x="60" y="60" width="240" height="330" fill={accent} />
            <rect x="260" y="130" width="320" height="190" fill={secondary} />
            <rect x="520" y="40" width="220" height="220" fill={fg} opacity="0.92" />
            <line x1="0" y1="225" x2="800" y2="225" stroke={fg} strokeWidth="2" />
          </>
        )}
        {pattern === 'rings' && (
          <>
            <circle cx="400" cy="225" r="190" stroke={accent} strokeWidth="28" fill="none" />
            <circle cx="400" cy="225" r="110" stroke={secondary} strokeWidth="4" strokeDasharray="12 10" fill="none" />
            <circle cx="400" cy="225" r="46" fill={fg} />
            <rect x="120" y="217" width="560" height="16" fill={accent} />
          </>
        )}
        {pattern === 'stripes' && (
          <>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <polygon
                key={i}
                points={`${i * 130 - 60},0 ${i * 130 + 25},0 ${i * 130 - 95},450 ${i * 130 - 180},450`}
                fill={i % 2 === 0 ? accent : secondary}
                opacity={i % 2 === 0 ? 0.92 : 0.45}
              />
            ))}
            <rect x="180" y="135" width="440" height="180" fill={bg} stroke={fg} strokeWidth="6" />
          </>
        )}
        {pattern === 'cross' && (
          <>
            <rect x="330" y="0" width="140" height="450" fill={accent} />
            <rect x="0" y="160" width="800" height="130" fill={secondary} />
            <rect x="330" y="160" width="140" height="130" fill={fg} />
            <circle cx="160" cy="90" r="34" fill={fg} />
            <circle cx="640" cy="360" r="34" fill={fg} />
          </>
        )}
        {pattern === 'prism' && (
          <>
            <polygon points="0,450 280,40 520,450" fill={accent} />
            <polygon points="280,450 530,30 800,450" fill={secondary} opacity="0.88" />
            <polygon points="180,0 620,0 400,320" fill={fg} opacity="0.18" />
            <line x1="0" y1="360" x2="800" y2="90" stroke={fg} strokeWidth="4" />
          </>
        )}
        {pattern === 'wave' && (
          <>
            {[0, 1, 2, 3, 4].map((i) => (
              <path
                key={i}
                d={`M0 ${90 + i * 70} Q 200 ${20 + i * 70}, 400 ${90 + i * 70} T 800 ${90 + i * 70}`}
                stroke={i % 2 === 0 ? accent : secondary}
                strokeWidth="22"
                fill="none"
              />
            ))}
            <rect x="520" y="80" width="160" height="290" fill={fg} opacity="0.9" />
          </>
        )}
        {pattern === 'grid' && (
          <>
            {Array.from({ length: 16 }).map((_, i) => {
              const col = i % 4;
              const row = Math.floor(i / 4);
              const fill =
                (col + row) % 3 === 0 ? accent : (col * 2 + row) % 4 === 0 ? secondary : 'transparent';
              return (
                <rect
                  key={i}
                  x={col * 200}
                  y={row * 112.5}
                  width="200"
                  height="112.5"
                  fill={fill}
                  stroke={fg}
                  strokeWidth="3"
                  opacity={fill === 'transparent' ? 0.28 : 0.95}
                />
              );
            })}
          </>
        )}
        {showLabel && (
          <text
            x="40"
            y="400"
            fill={fg}
            fontFamily="Archivo, sans-serif"
            fontSize="110"
            fontWeight="900"
            letterSpacing="-4"
            opacity="0.92"
          >
            {monogram}
          </text>
        )}
      </svg>
    </div>
  );
};
