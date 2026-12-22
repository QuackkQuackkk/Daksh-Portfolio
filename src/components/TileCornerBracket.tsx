import React, { useEffect, useState } from 'react';

/**
 * Signature thick black L-bracket registration mark at each tile's bottom-right corner.
 */
export const TileCornerBracket: React.FC = () => (
  <svg
    viewBox="0 0 96 96"
    fill="#0A0A0A"
    className="pointer-events-none absolute right-0 bottom-0 h-16 w-16 md:h-20 md:w-20 z-10"
    aria-hidden="true"
  >
    <path d="M84 0 H96 V96 H0 V84 H84 Z" />
  </svg>
);

/**
 * Crisp white/black L-corner crosshair cursor matching gaspardcourrier.com
 * on fine-pointer desktop devices.
 */
export const CustomCornerCursor: React.FC = () => {
  const [pos, setPos] = useState<{ x: number; y: number; visible: boolean }>({
    x: -100,
    y: -100,
    visible: false,
  });

  useEffect(() => {
    const isFine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFine || reduced) return;

    document.body.classList.add('gc-has-custom-cursor');

    const handleMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY, visible: true });
    };
    const handleLeave = () => setPos((prev) => ({ ...prev, visible: false }));

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      document.body.classList.remove('gc-has-custom-cursor');
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  if (!pos.visible) return null;

  return (
    <div
      className="pointer-events-none fixed left-0 top-0 z-[120] hidden md:block"
      style={{
        transform: `translate3d(${pos.x - 2}px, ${pos.y - 2}px, 0)`,
      }}
      aria-hidden="true"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M1 14V1H14" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="square" />
        <path d="M2 13V2H13" stroke="#0A0A0A" strokeWidth="2.2" strokeLinecap="square" />
      </svg>
    </div>
  );
};
