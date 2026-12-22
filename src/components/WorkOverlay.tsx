import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, ArrowLeft, Grid2x2 } from 'lucide-react';
import { getFeaturedWorks } from '../utils/contentStore';
import {
  buildWorkMetaLine,
  filterWorks,
  formatSlideCounter,
  formatTimecode,
  nextWorkIndex,
  prevWorkIndex,
  type WorkCategory,
  type WorkItem,
} from '../utils/portfolioLogic';
import { ArrowLeftBold, ArrowRightBold, BlockText, CrossClose } from './BlockGlyphs';
import { WorkArtFrame } from './WorkArtFrame';

interface WorkOverlayProps {
  open: boolean;
  works: WorkItem[];
  initialWorkIndex?: number;
  initialWorkId?: string | null;
  onClose: () => void;
  onOpenEditor?: () => void;
}

const ARCHIVE_ACCENTS = ['#FF1FCB', '#FF4B12', '#00A63C', '#1592FF'];

const CATEGORY_TABS: Array<{ id: WorkCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'personal', label: 'Personal' },
  { id: 'broadcast', label: 'Broadcast' },
  { id: 'commercial', label: 'Commercial' },
];

/**
 * Interactive procedural motion reel canvas so clicking PLAY always launches
 * a real, crisp, frame-accurate kinetic preview synced to the selected work.
 */
const MotionReelCanvas: React.FC<{
  work: WorkItem;
  playing: boolean;
  progress: number;
}> = ({ work, playing, progress }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const progressRef = useRef(progress);
  const playingRef = useRef(playing);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    if (!work.image) {
      imgRef.current = null;
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = work.image;
    img.onload = () => {
      imgRef.current = img;
    };
  }, [work.image]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const startTime = performance.now();

    const draw = (now: number) => {
      const w = canvas.width;
      const h = canvas.height;
      const t = progressRef.current;
      const wobble = playingRef.current ? (now - startTime) * 0.001 : t * work.durationSec;

      ctx.fillStyle = work.visual.bg;
      ctx.fillRect(0, 0, w, h);

      // Background image with kinetic scale & subtle horizontal split-slice drift
      const img = imgRef.current;
      if (img && img.complete && img.naturalWidth > 0) {
        const scale = 1.04 + Math.sin(t * Math.PI * 2) * 0.04;
        const dw = w * scale;
        const dh = h * scale;
        const dx = (w - dw) / 2 + Math.cos(wobble * 0.6) * 14;
        const dy = (h - dh) / 2 + Math.sin(wobble * 0.4) * 8;
        ctx.drawImage(img, dx, dy, dw, dh);

        // Occasional brutalist editorial slice offset
        const sliceActive = Math.sin(t * Math.PI * 10) > 0.72;
        if (sliceActive) {
          const sy = img.naturalHeight * 0.34;
          const sh = img.naturalHeight * 0.16;
          ctx.save();
          ctx.globalAlpha = 0.85;
          ctx.drawImage(
            img,
            0,
            sy,
            img.naturalWidth,
            sh,
            Math.sin(wobble * 9) * 32,
            h * 0.34,
            w,
            h * 0.16
          );
          ctx.restore();
        }
      } else {
        // Bold kinetic geometric sequence for non-raster archive items
        ctx.fillStyle = work.visual.accent;
        const barCount = 6;
        for (let i = 0; i < barCount; i++) {
          const phase = wobble * 1.4 + i * 0.7;
          const bw = w * (0.14 + Math.abs(Math.sin(phase)) * 0.12);
          const bx = ((i / barCount) * w + Math.sin(phase) * 40) % (w + 100) - 50;
          ctx.globalAlpha = i % 2 === 0 ? 0.92 : 0.45;
          ctx.fillRect(bx, 0, bw, h);
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = work.visual.fg;
        ctx.lineWidth = 4;
        const radius = 90 + Math.sin(wobble * 2) * 45;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Crisp broadcast contrast scrim + kinetic framing overlay
      const grad = ctx.createLinearGradient(0, h * 0.52, 0, h);
      grad.addColorStop(0, 'rgba(10,10,10,0)');
      grad.addColorStop(1, 'rgba(10,10,10,0.72)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Corner registration brackets
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 3;
      const m = 34;
      const len = 28;
      // Top-left
      ctx.beginPath();
      ctx.moveTo(m, m + len);
      ctx.lineTo(m, m);
      ctx.lineTo(m + len, m);
      // Top-right
      ctx.moveTo(w - m - len, m);
      ctx.lineTo(w - m, m);
      ctx.lineTo(w - m, m + len);
      // Bottom-right
      ctx.moveTo(w - m, h - m - len);
      ctx.lineTo(w - m, h - m);
      ctx.lineTo(w - m - len, h - m);
      ctx.stroke();

      // Center kinetic crosshair pulse
      const cx = w / 2 + Math.sin(wobble * 0.8) * 18;
      const cy = h / 2 + Math.cos(wobble * 0.6) * 10;
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 18, cy);
      ctx.lineTo(cx + 18, cy);
      ctx.moveTo(cx, cy - 18);
      ctx.lineTo(cx, cy + 18);
      ctx.stroke();

      // Animated accent wipe bar at bottom edge
      ctx.fillStyle = work.visual.accent;
      ctx.fillRect(0, h - 6, w * t, 6);

      // Title plate inside reel
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 44px Archivo, sans-serif';
      ctx.textBaseline = 'bottom';
      ctx.fillText(work.title, 44, h - 64);

      ctx.font = '600 16px "IBM Plex Mono", monospace';
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.fillText(
        `${work.year}  ·  ${work.tools.join(' / ')}  ·  FRAME ${String(Math.floor(t * work.durationSec * 25)).padStart(4, '0')}  ·  25 FPS`,
        44,
        h - 32
      );

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [work]);

  return (
    <canvas
      ref={canvasRef}
      width={1280}
      height={720}
      data-testid="motion-reel-canvas"
      className="h-full w-full object-cover"
    />
  );
};

export const WorkOverlay: React.FC<WorkOverlayProps> = ({
  open,
  works,
  initialWorkIndex = 0,
  initialWorkId = null,
  onClose,
  onOpenEditor,
}) => {
  const featuredWorks = useMemo(() => getFeaturedWorks(works), [works]);
  const [mode, setMode] = useState<'carousel' | 'archive' | 'player'>('carousel');
  const [slideSource, setSlideSource] = useState<'featured' | 'filtered'>('featured');
  const [slideIndex, setSlideIndex] = useState(initialWorkIndex);
  const [category, setCategory] = useState<WorkCategory>('all');
  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (open) {
      if (initialWorkId) {
        const featuredIdx = featuredWorks.findIndex((w) => w.id === initialWorkId);
        if (featuredIdx >= 0) {
          setSlideSource('featured');
          setSlideIndex(featuredIdx);
        } else {
          const allIdx = works.findIndex((w) => w.id === initialWorkId);
          if (allIdx >= 0) {
            setCategory('all');
            setSlideSource('filtered');
            setSlideIndex(allIdx);
          } else {
            setSlideSource('featured');
            setSlideIndex(initialWorkIndex % Math.max(1, featuredWorks.length));
          }
        }
      } else {
        setSlideSource('featured');
        setSlideIndex(initialWorkIndex % Math.max(1, featuredWorks.length));
      }
      setMode('carousel');
      setElapsed(0);
      setPlaying(true);
    }
  }, [open, initialWorkIndex, initialWorkId, featuredWorks, works]);

  const filteredWorks = useMemo(() => filterWorks(works, category), [works, category]);
  const slideList = slideSource === 'featured' ? featuredWorks : filteredWorks;
  const safeIdx = slideList.length > 0 ? slideIndex % slideList.length : 0;
  const currentWork = slideList[safeIdx] ?? works[0];

  // Reel playback timer
  useEffect(() => {
    if (!open || mode !== 'player' || !playing) return;
    const interval = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 0.1;
        return next >= currentWork.durationSec ? 0 : next;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [open, mode, playing, currentWork.durationSec]);

  // Keyboard navigation
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mode === 'player') {
          setMode('carousel');
        } else if (mode === 'archive') {
          setMode('carousel');
        } else {
          onClose();
        }
      } else if (mode === 'carousel' && e.key === 'ArrowRight') {
        setSlideIndex((i) => nextWorkIndex(i, slideList.length));
      } else if (mode === 'carousel' && e.key === 'ArrowLeft') {
        setSlideIndex((i) => prevWorkIndex(i, slideList.length));
      } else if (mode === 'player' && e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, mode, slideList.length, onClose]);

  if (!open || !currentWork) return null;

  const progress = currentWork.durationSec > 0 ? elapsed / currentWork.durationSec : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="My Work showcase"
    >
      <div className="relative h-full w-full overflow-hidden border-2 border-[#0A0A0A] bg-[#0A0A0A] gc-content-enter">
        {/* ================= CAROUSEL MODE ================= */}
        {mode === 'carousel' && (
          <div className="relative h-full w-full">
            <WorkArtFrame
              work={currentWork}
              className="h-full w-full"
              animate
              showLabel
            />

            {/* Measured dark bottom scrim for guaranteed AA legibility */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(10,10,10,0.22) 0%, rgba(10,10,10,0) 28%, rgba(10,10,10,0.28) 62%, rgba(10,10,10,0.88) 100%)',
              }}
            />

            {/* Top controls bar matching reference: [<-] [01 / 07] [->] ... [ALL 23] [x] */}
            <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between p-4 md:p-8">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSlideIndex((i) => prevWorkIndex(i, slideList.length))}
                  aria-label="Previous project"
                  className="flex h-11 w-11 items-center justify-center bg-white text-[#0A0A0A] transition-colors hover:bg-[#FF1FCB]"
                >
                  <ArrowLeftBold className="h-4 w-4" />
                </button>
                <div
                  data-testid="work-slide-counter"
                  className="flex h-11 items-center bg-[#A9ACB4] px-4 text-xs font-bold tracking-wider text-[#0A0A0A] gc-mono whitespace-nowrap shrink-0"
                >
                  {formatSlideCounter(slideIndex, slideList.length)}
                </div>
                <button
                  type="button"
                  onClick={() => setSlideIndex((i) => nextWorkIndex(i, slideList.length))}
                  aria-label="Next project"
                  className="flex h-11 w-11 items-center justify-center bg-white text-[#0A0A0A] transition-colors hover:bg-[#FF1FCB]"
                >
                  <ArrowRightBold className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                {onOpenEditor && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenEditor();
                    }}
                    className="hidden h-11 items-center bg-[#FF1FCB] px-4 text-xs font-extrabold uppercase tracking-wider text-[#0A0A0A] transition-colors hover:bg-white sm:flex whitespace-nowrap shrink-0"
                  >
                    Edit Works
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMode('archive')}
                  className="flex h-11 items-center gap-2 bg-[#A9ACB4] px-4 text-xs font-extrabold uppercase tracking-wider text-[#0A0A0A] transition-colors hover:bg-white whitespace-nowrap shrink-0"
                >
                  <Grid2x2 className="h-4 w-4" />
                  <span className="hidden sm:inline">All {works.length} Works</span>
                  <span className="sm:hidden">Index</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close work gallery"
                  className="flex h-11 w-11 items-center justify-center bg-white text-[#0A0A0A] transition-colors hover:bg-[#FF4B12]"
                >
                  <CrossClose className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Bottom-left project plate */}
            <div className="absolute inset-x-0 bottom-0 z-20 p-5 md:p-10">
              <div className="max-w-3xl">
                <div className="mb-3 max-w-full overflow-hidden">
                  <BlockText
                    lines={[currentWork.title]}
                    color="#FFFFFF"
                    height={currentWork.title.length > 18 ? 34 : 44}
                    className="max-w-full h-auto max-h-10 md:max-h-14"
                    ariaLabel={currentWork.title}
                  />
                </div>
                <p className="mb-4 max-w-xl text-sm md:text-base font-medium leading-relaxed text-white/95">
                  {currentWork.description}
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <span className="text-xs font-medium tracking-wide text-white/85">
                    {buildWorkMetaLine(currentWork)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setElapsed(0);
                      setPlaying(true);
                      setMode('player');
                    }}
                    className="flex h-11 items-center gap-2.5 bg-[#A9ACB4] px-5 text-xs font-extrabold uppercase tracking-wider text-[#0A0A0A] transition-colors hover:bg-white whitespace-nowrap shrink-0"
                  >
                    <ArrowRightBold className="h-3.5 w-3.5" />
                    <span>PLAY</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= INTERACTIVE REEL PLAYER ================= */}
        {mode === 'player' && (
          <div className="relative flex h-full w-full flex-col bg-[#0A0A0A]">
            <div className="flex items-center justify-between border-b-2 border-white/15 bg-[#0A0A0A] px-4 py-3 md:px-6">
              <button
                type="button"
                onClick={() => setMode('carousel')}
                className="flex h-10 items-center gap-2 bg-white px-4 text-xs font-extrabold uppercase tracking-wider text-[#0A0A0A] transition-colors hover:bg-[#FF1FCB] whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
              <div className="text-xs font-bold uppercase tracking-wider text-white/80 truncate px-4">
                {currentWork.title} — Motion Preview
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close player"
                className="flex h-10 w-10 items-center justify-center bg-white text-[#0A0A0A] transition-colors hover:bg-[#FF4B12]"
              >
                <CrossClose className="h-4 w-4" />
              </button>
            </div>

            <div className="relative flex-1 overflow-hidden bg-[#0A0A0A]">
              <MotionReelCanvas work={currentWork} playing={playing} progress={progress} />
            </div>

            <div className="flex items-center gap-4 border-t-2 border-white/15 bg-[#0A0A0A] px-4 py-4 md:px-6">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? 'Pause preview' : 'Play preview'}
                className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#FF1FCB] text-[#0A0A0A] transition-colors hover:bg-white"
              >
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>

              <div className="flex-1">
                <input
                  type="range"
                  min={0}
                  max={currentWork.durationSec}
                  step={0.1}
                  value={elapsed}
                  aria-label="Seek motion preview timeline"
                  onChange={(e) => setElapsed(parseFloat(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none bg-white/25 accent-[#FF1FCB]"
                />
              </div>

              <span className="text-xs font-bold text-white gc-mono whitespace-nowrap shrink-0">
                {formatTimecode(elapsed)} / {formatTimecode(currentWork.durationSec)}
              </span>
            </div>
          </div>
        )}

        {/* ================= ALL 23 WORKS ARCHIVE ================= */}
        {mode === 'archive' && (
          <div className="flex h-full w-full flex-col bg-[#E3E3E3] text-[#0A0A0A]">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#0A0A0A] bg-[#E3E3E3] px-5 py-4 md:px-8">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setMode('carousel')}
                  className="flex h-10 items-center gap-2 border-2 border-[#0A0A0A] bg-white px-3.5 text-xs font-extrabold uppercase tracking-wider text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A] hover:text-white whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Featured</span>
                </button>
                <div className="flex items-center gap-3">
                  <BlockText lines={['MY WORK']} height={24} color="#0A0A0A" ariaLabel="My Work" />
                  <span className="text-xs font-bold text-[#1A1A1A] gc-mono whitespace-nowrap">
                    ({filteredWorks.length})
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 border-2 border-[#0A0A0A] bg-[#FAFAFA] p-1">
                  {CATEGORY_TABS.map((tab) => {
                    const active = category === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setCategory(tab.id)}
                        className={`px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#0A0A0A] text-white'
                            : 'text-[#0A0A0A] hover:bg-[#E3E3E3]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close work archive"
                  className="flex h-10 w-10 items-center justify-center border-2 border-[#0A0A0A] bg-white text-[#0A0A0A] transition-colors hover:bg-[#FF4B12]"
                >
                  <CrossClose className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="gc-scroll flex-1 overflow-y-auto p-5 md:p-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {filteredWorks.map((work, idx) => {
                  const accent = ARCHIVE_ACCENTS[idx % ARCHIVE_ACCENTS.length];
                  return (
                    <button
                      key={work.id}
                      type="button"
                      data-work={work.id}
                      onClick={() => {
                        setSlideSource('filtered');
                        setSlideIndex(idx);
                        setMode('carousel');
                      }}
                      className="group flex flex-col border-2 border-[#0A0A0A] bg-[#FAFAFA] text-left transition-transform duration-150 hover:-translate-y-0.5"
                    >
                      <div className="relative aspect-video w-full overflow-hidden border-b-2 border-[#0A0A0A]">
                        <WorkArtFrame
                          work={work}
                          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                          showLabel={!work.image}
                        />
                        <span
                          className="absolute left-0 top-0 px-2 py-1 text-[11px] font-bold text-[#0A0A0A] gc-mono"
                          style={{ backgroundColor: accent }}
                        >
                          {work.year}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-3.5">
                        <h3 className="mb-1.5 text-sm font-black uppercase leading-tight tracking-tight text-[#0A0A0A]">
                          {work.title}
                        </h3>
                        <p className="text-[11px] font-medium leading-snug text-[#444]">
                          {work.context} · {work.tools.join(' · ')}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
