import React from 'react';

/**
 * Heavy brutalist modular block glyph dictionary.
 * Each glyph uses a bold 4x5 solid-slab integer grid (thick architectural
 * strokes with tight counters) matching the unmistakable visual weight of
 * gaspardcourrier.com's custom display lettering.
 */
const GLYPH_GRID: Record<string, string[]> = {
  A: ['1111', '1001', '1111', '1001', '1001'],
  B: ['1110', '1001', '1110', '1001', '1110'],
  C: ['1111', '1000', '1000', '1000', '1111'],
  D: ['1110', '1001', '1001', '1001', '1110'],
  E: ['1111', '1000', '1110', '1000', '1111'],
  F: ['1111', '1000', '1110', '1000', '1000'],
  G: ['1111', '1000', '1011', '1001', '1111'],
  H: ['1001', '1001', '1111', '1001', '1001'],
  I: ['111', '010', '010', '010', '111'],
  J: ['0001', '0001', '0001', '1001', '1111'],
  K: ['1001', '1010', '1100', '1010', '1001'],
  L: ['1000', '1000', '1000', '1000', '1111'],
  M: ['10001', '11011', '10101', '10001', '10001'],
  N: ['1001', '1101', '1011', '1001', '1001'],
  O: ['1111', '1001', '1001', '1001', '1111'],
  P: ['1111', '1001', '1111', '1000', '1000'],
  Q: ['1111', '1001', '1001', '1011', '1111'],
  R: ['1111', '1001', '1110', '1010', '1001'],
  S: ['1111', '1000', '1111', '0001', '1111'],
  T: ['111', '010', '010', '010', '010'],
  U: ['1001', '1001', '1001', '1001', '1111'],
  V: ['1001', '1001', '1001', '1111', '0110'],
  W: ['10001', '10001', '10101', '11011', '10001'],
  X: ['1001', '1111', '0110', '1111', '1001'],
  Y: ['1001', '1001', '1111', '0001', '1111'],
  Z: ['1111', '0010', '0100', '1000', '1111'],
  '0': ['1111', '1001', '1001', '1001', '1111'],
  '1': ['0110', '0010', '0010', '0010', '0111'],
  '2': ['1111', '0001', '1111', '1000', '1111'],
  '3': ['1111', '0001', '0111', '0001', '1111'],
  '4': ['1001', '1001', '1111', '0001', '0001'],
  '5': ['1111', '1000', '1111', '0001', '1111'],
  '6': ['1111', '1000', '1111', '1001', '1111'],
  '7': ['1111', '0001', '0010', '0100', '0100'],
  '8': ['1111', '1001', '1111', '1001', '1111'],
  '9': ['1111', '1001', '1111', '0001', '1111'],
  "'": ['1', '1', '0', '0', '0'],
  '-': ['000', '000', '111', '000', '000'],
  '—': ['0000', '0000', '1111', '0000', '0000'],
  ' ': ['00', '00', '00', '00', '00'],
};

function normalizeChar(ch: string): string {
  const upper = ch.toUpperCase();
  if (upper === 'É' || upper === 'È' || upper === 'Ê' || upper === 'Ë') return 'E';
  if (upper === 'À' || upper === 'Â') return 'A';
  if (upper === 'Ç') return 'C';
  if (upper === 'Î' || upper === 'Ï') return 'I';
  if (upper === 'Ô') return 'O';
  if (upper === 'Ù' || upper === 'Û') return 'U';
  if (upper === '’') return "'";
  return upper;
}

interface BlockTextProps {
  lines: string[];
  color?: string;
  height?: number;
  className?: string;
  letterGap?: number;
  lineGap?: number;
  ariaLabel?: string;
}

/**
 * Renders ultra-chunky brutalist block typography with heavy vertical stems
 * (1.28x optical unit width, crisp small counters) so headlines read as bold
 * graphic poster lettering instead of thin pixel fonts.
 */
export const BlockText: React.FC<BlockTextProps> = ({
  lines,
  color = 'currentColor',
  height,
  className = '',
  letterGap = 0.85,
  lineGap = 1.25,
  ariaLabel,
}) => {
  const rows = 5;
  const rowH = 1.05;
  const cellW = 1.05;
  const expandX = 0.24; // Extra horizontal slab mass for chunky brutalist feel
  const expandY = 0.08;

  const lineWidths = lines.map((line) => {
    let w = 0;
    for (let i = 0; i < line.length; i++) {
      const ch = normalizeChar(line[i]);
      const glyph = GLYPH_GRID[ch] ?? GLYPH_GRID[' '];
      w += glyph[0].length * cellW;
      if (i < line.length - 1) w += letterGap;
    }
    return w;
  });

  const maxWidth = Math.max(1, ...lineWidths);
  const totalHeight = lines.length * rows * rowH + Math.max(0, lines.length - 1) * lineGap;
  const rects: Array<{ x: number; y: number; w: number; h: number }> = [];

  lines.forEach((line, lineIdx) => {
    let cursorX = 0;
    const offsetY = lineIdx * (rows * rowH + lineGap);
    for (let c = 0; c < line.length; c++) {
      const rawChar = line[c];
      const ch = normalizeChar(rawChar);
      const glyph = GLYPH_GRID[ch] ?? GLYPH_GRID[' '];
      const gw = glyph[0].length;

      if (rawChar.toUpperCase() === 'É') {
        rects.push({ x: cursorX + 1.4, y: offsetY - 1.35, w: 1.9, h: 0.9 });
      }

      for (let r = 0; r < glyph.length; r++) {
        let runStart = -1;
        for (let col = 0; col <= gw; col++) {
          const filled = col < gw && glyph[r][col] === '1';
          if (filled && runStart === -1) {
            runStart = col;
          } else if (!filled && runStart !== -1) {
            rects.push({
              x: cursorX + runStart * cellW - expandX * 0.25,
              y: offsetY + r * rowH,
              w: (col - runStart) * cellW + expandX * 0.5,
              h: rowH + expandY,
            });
            runStart = -1;
          }
        }
      }
      cursorX += gw * cellW + letterGap;
    }
  });

  const hasAccent = lines.some((l) => l.toUpperCase().includes('É'));
  const minY = hasAccent ? -1.5 : 0;

  return (
    <svg
      viewBox={`-0.1 ${minY} ${maxWidth + 0.35} ${totalHeight - minY + 0.2}`}
      height={height}
      fill={color}
      className={`block shrink-0 ${className}`}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
    >
      {rects.map((rect, idx) => (
        <rect key={idx} x={rect.x} y={rect.y} width={rect.w} height={rect.h} />
      ))}
    </svg>
  );
};

interface GiantNumeralProps {
  digit: '1' | '3' | '4' | '5';
  color?: string;
  className?: string;
}

/**
 * Oversized brutalist geometric numerals (#A9ACB4) embedded in the right half
 * of tiles 01, 03, 04, and 05 — matching the exact silhouette of the live site.
 */
export const GiantNumeral: React.FC<GiantNumeralProps> = ({
  digit,
  color = '#A9ACB4',
  className = '',
}) => {
  switch (digit) {
    case '1':
      return (
        <svg viewBox="0 0 240 450" fill={color} className={className} aria-hidden="true">
          <polygon points="88,0 162,0 162,368 240,368 240,450 0,450 0,368 88,368 88,125 32,162 0,94" />
        </svg>
      );
    case '3':
      return (
        <svg viewBox="0 0 260 450" fill={color} className={className} aria-hidden="true">
          <path d="M0 0 H260 V450 H0 V360 H185 V268 H82 V182 H185 V90 H0 Z" />
        </svg>
      );
    case '4':
      return (
        <svg viewBox="0 0 270 450" fill={color} className={className} aria-hidden="true">
          <path d="M0 0 H98 V210 H178 V0 H270 V450 H178 V292 H0 Z" />
        </svg>
      );
    case '5':
      return (
        <svg viewBox="0 0 270 450" fill={color} className={className} aria-hidden="true">
          <path d="M0 0 H270 V90 H98 V178 H270 V450 H0 V360 H182 V268 H0 Z" />
        </svg>
      );
  }
};

export const LogoMark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 64 64" fill="#0A0A0A" className={className} aria-hidden="true">
    <path d="M0 0 H26 V10 H10 V26 H0 Z" />
    <path d="M38 0 H64 V26 H54 V10 H38 Z" />
    <path d="M0 38 H10 V54 H26 V64 H0 Z" />
    <path d="M30 34 H56 V60 H46 V46 L31 61 L24 54 L39 39 H30 Z" transform="rotate(-90 43 47)" />
  </svg>
);

export const ArrowNE: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-4 h-4',
  color = 'currentColor',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M6 18L18 6M18 6H8M18 6V16"
      stroke={color}
      strokeWidth="3.8"
      strokeLinecap="square"
    />
  </svg>
);

export const ArrowRightBold: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-5 h-5',
  color = 'currentColor',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 12H19M19 12L12.5 5.5M19 12L12.5 18.5"
      stroke={color}
      strokeWidth="3.6"
      strokeLinecap="square"
    />
  </svg>
);

export const ArrowLeftBold: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-5 h-5',
  color = 'currentColor',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M20 12H5M5 12L11.5 5.5M5 12L11.5 18.5"
      stroke={color}
      strokeWidth="3.6"
      strokeLinecap="square"
    />
  </svg>
);

export const CrossClose: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-4 h-4',
  color = 'currentColor',
}) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 4L16 16M16 4L4 16"
      stroke={color}
      strokeWidth="2.4"
      strokeLinecap="square"
    />
  </svg>
);
