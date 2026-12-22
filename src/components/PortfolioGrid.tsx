import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Pencil } from 'lucide-react';
import type { PortfolioContent } from '../data/defaultPortfolioContent';
import { getFeaturedWorks } from '../utils/contentStore';
import {
  getGridTracks,
  getTileBadgeAccent,
  type TileId,
} from '../utils/portfolioLogic';
import {
  ArrowNE,
  ArrowRightBold,
  BlockText,
  CrossClose,
  GiantNumeral,
  LogoMark,
} from './BlockGlyphs';
import type { EditorTab } from './PortfolioEditorDrawer';
import { TileCornerBracket } from './TileCornerBracket';
import { WorkArtFrame } from './WorkArtFrame';

interface PortfolioGridProps {
  content: PortfolioContent;
  activeTile: TileId | null;
  onSelectTile: (tile: TileId | null) => void;
  onOpenWork: (workIndex?: number) => void;
  onOpenEmail: () => void;
  onOpenLegal: () => void;
  onOpenEditor: (tab: EditorTab) => void;
}

export const PortfolioGrid: React.FC<PortfolioGridProps> = ({
  content,
  activeTile,
  onSelectTile,
  onOpenWork,
  onOpenEmail,
  onOpenLegal,
  onOpenEditor,
}) => {
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [nextExpanded, setNextExpanded] = useState(false);
  const [selectedJourneyId, setSelectedJourneyId] = useState(
    content.journey[content.journey.length - 1]?.id ?? ''
  );
  const [activeWorkReelIdx, setActiveWorkReelIdx] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const featuredWorks = useMemo(() => getFeaturedWorks(content.works), [content.works]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!content.journey.some((j) => j.id === selectedJourneyId)) {
      setSelectedJourneyId(content.journey[content.journey.length - 1]?.id ?? '');
    }
  }, [content.journey, selectedJourneyId]);

  useEffect(() => {
    if (featuredWorks.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveWorkReelIdx((prev) => (prev + 1) % featuredWorks.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [featuredWorks.length]);

  const safeWorkIdx = activeWorkReelIdx % Math.max(1, featuredWorks.length);
  const activeWork = featuredWorks[safeWorkIdx] ?? content.works[0];

  const tracks = getGridTracks(activeTile);
  const { palette, tileHeaders } = content;

  const TILE_PATHS: Record<TileId, string> = {
    0: '/about',
    1: '/work',
    2: '/skills',
    3: '/journey',
    4: '/next',
    5: '/contact',
  };

  const toggleTile = (id: TileId) => {
    if (id === 1) {
      onOpenWork(safeWorkIdx);
      return;
    }
    onSelectTile(activeTile === id ? null : id);
  };

  const handleTileLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, id: TileId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    toggleTile(id);
  };

  const renderHeaderBadge = (id: TileId, label: string, isExpanded: boolean) => {
    const accent = getTileBadgeAccent(id);
    if (isExpanded) {
      return (
        <span
          className="inline-flex h-6 items-center px-1.5 text-[11px] font-black leading-none gc-mono"
          style={{ backgroundColor: accent.bg, color: accent.fg }}
        >
          {label}
        </span>
      );
    }
    return (
      <span
        className="inline-flex h-6 items-center text-[11px] font-black leading-none gc-mono"
        style={{ color: palette.ink }}
      >
        {label}
      </span>
    );
  };

  const renderSectionEditButton = (tab: EditorTab, label: string) => (
    <button
      type="button"
      onClick={() => onOpenEditor(tab)}
      aria-label={`Edit ${label}`}
      className="inline-flex h-8 items-center gap-1.5 border-[1.5px] border-[#0A0A0A] bg-white px-2.5 text-[10px] font-black uppercase tracking-wider text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A] hover:text-white whitespace-nowrap shrink-0"
    >
      <Pencil className="h-3 w-3" />
      <span>Edit</span>
    </button>
  );

  const gridStyle: React.CSSProperties = isMobile
    ? { backgroundColor: palette.ink }
    : {
        gridTemplateColumns: tracks.columns,
        gridTemplateRows: tracks.rows,
        backgroundColor: palette.ink,
      };

  const tile0Open = activeTile === 0;
  const tile2Open = activeTile === 2;
  const tile3Open = activeTile === 3;
  const tile4Open = activeTile === 4;
  const tile5Open = activeTile === 5;
  const anyOtherOpen = activeTile !== null;

  return (
    <main
      className={`h-full w-full ${
        isMobile
          ? 'grid grid-cols-1 gap-[2px] min-h-screen'
          : 'grid gap-[2px] gc-grid-transition'
      }`}
      style={gridStyle}
    >
      <h1 className="sr-only">
        {content.brand.fullName} — {content.brand.role}
      </h1>

      {/* ================= TILE 01 — WHO I AM ================= */}
      <section
        data-tile="0"
        aria-label={`${tileHeaders[0].num} ${tileHeaders[0].titleLines.join(' ')}`}
        className="relative overflow-hidden gc-tile-enter"
        style={{
          backgroundColor: palette.tile0,
          animationDelay: '0ms',
          minHeight: isMobile ? (tile0Open ? '420px' : '260px') : undefined,
        }}
      >
        <GiantNumeral
          digit="1"
          color={palette.grey}
          className={`pointer-events-none absolute transition-all duration-500 ${
            tile0Open
              ? 'left-0 top-0 h-[82%] w-auto -translate-x-[72%] opacity-95'
              : anyOtherOpen && (tile3Open || tile4Open || tile5Open)
                ? 'right-1 bottom-0 h-[88%] w-auto'
                : tile2Open
                  ? 'left-1/2 bottom-2 h-[34%] w-auto -translate-x-1/2'
                  : 'right-0 bottom-0 h-full w-auto'
          }`}
        />

        {!tile0Open ? (
          <a
            href={TILE_PATHS[0]}
            onClick={(e) => handleTileLinkClick(e, 0)}
            aria-label={`Open ${tileHeaders[0].num} ${tileHeaders[0].titleLines.join(' ')}`}
            className="group relative z-10 flex h-full w-full flex-col justify-between p-4 md:p-5 text-left"
          >
            <div className="flex w-full items-start justify-between">
              <div>
                {renderHeaderBadge(0, tileHeaders[0].num, false)}
                <div className="mt-2 transition-transform duration-200 group-hover:translate-x-0.5">
                  <BlockText
                    lines={tileHeaders[0].titleLines}
                    height={tile2Open ? 30 : anyOtherOpen && !tile3Open ? 28 : 48}
                    color={palette.ink}
                    ariaLabel={tileHeaders[0].titleLines.join(' ')}
                  />
                </div>
              </div>
              <ArrowNE
                color={palette.ink}
                className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </div>

            {!anyOtherOpen && (
              <div className="flex items-end gap-3">
                <LogoMark className="h-14 w-14 shrink-0 md:h-16 md:w-16" />
                <BlockText
                  lines={content.brand.wordmarkLines}
                  height={32}
                  letterGap={0.75}
                  lineGap={1.1}
                  color={palette.ink}
                  ariaLabel={content.brand.wordmarkLines.join(' ')}
                />
              </div>
            )}
          </a>
        ) : (
          <div className="relative z-10 flex h-full w-full flex-col justify-between overflow-y-auto gc-scroll p-6 md:pl-36 md:pr-16 md:py-10 lg:pl-48 lg:pr-20 lg:py-12 gc-content-enter">
            <div className="absolute right-5 top-5 z-20 flex items-center gap-2">
              {renderSectionEditButton('about', '01 About')}
              <button
                type="button"
                onClick={() => onSelectTile(null)}
                aria-label="Close 01 Who I Am"
                className="flex h-10 w-10 items-center justify-center text-[#0A0A0A] transition-transform hover:scale-110"
              >
                <CrossClose className="h-4 w-4" />
              </button>
            </div>

            <div>
              {renderHeaderBadge(0, tileHeaders[0].num, true)}
              <div className="mt-2">
                <BlockText
                  lines={tileHeaders[0].titleLines}
                  height={isMobile ? 42 : 56}
                  color={palette.ink}
                  ariaLabel={tileHeaders[0].titleLines.join(' ')}
                />
              </div>
            </div>

            <div className="my-6 max-w-2xl">
              <p className="text-[28px] md:text-[42px] lg:text-[50px] font-bold leading-[1.12] tracking-[-0.03em] text-[#0A0A0A]">
                {content.about.leadPrefix}{' '}
                <span className="inline-block bg-white px-2 pb-0.5 underline decoration-[3px] underline-offset-[6px]">
                  {content.about.highlight1}
                </span>{' '}
                <span className="underline decoration-[3px] underline-offset-[6px]">
                  {content.about.connector}
                </span>{' '}
                <span
                  className="inline-block px-2 pb-0.5 underline decoration-[3px] underline-offset-[6px]"
                  style={{ backgroundColor: palette.tile4 }}
                >
                  {content.about.highlight2}
                </span>
                {aboutExpanded && content.about.leadSuffix}
              </p>
            </div>

            <div className="max-w-xl space-y-5 pb-2">
              <p className="text-base md:text-lg font-medium leading-snug text-[#0A0A0A]">
                {content.about.intro}
              </p>

              <button
                type="button"
                onClick={() => setAboutExpanded((v) => !v)}
                aria-expanded={aboutExpanded}
                className="inline-flex h-11 items-center border-[1.5px] border-[#0A0A0A] px-5 text-xs font-extrabold uppercase tracking-widest text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A] hover:text-white"
              >
                {aboutExpanded ? content.about.readLessLabel : content.about.readMoreLabel}
              </button>

              {aboutExpanded && (
                <div className="border-t-2 border-[#0A0A0A] pt-4 gc-content-enter">
                  <p className="mb-1.5 text-[11px] font-black uppercase tracking-widest text-[#0A0A0A]">
                    {content.about.moreTitle}
                  </p>
                  <p className="text-sm md:text-base font-medium leading-relaxed text-[#0A0A0A]">
                    {content.about.moreBody}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {!tile0Open && <TileCornerBracket />}
      </section>

      {/* ================= TILE 02 — MY WORK ================= */}
      <section
        data-tile="1"
        aria-label={`${tileHeaders[1].num} ${tileHeaders[1].titleLines.join(' ')}`}
        className="relative overflow-hidden gc-tile-enter"
        style={{
          backgroundColor: palette.tile1,
          animationDelay: '60ms',
          minHeight: isMobile ? '280px' : undefined,
        }}
      >
        {activeWork && (
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <WorkArtFrame work={activeWork} className="h-full w-full" animate />
          </div>
        )}

        <div
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              safeWorkIdx === 0 && activeWork?.id === 'la-grasse-matinee'
                ? 'linear-gradient(180deg, rgba(227,227,227,0.45) 0%, rgba(227,227,227,0.06) 45%, rgba(227,227,227,0.18) 100%)'
                : 'linear-gradient(180deg, rgba(227,227,227,0.82) 0%, rgba(227,227,227,0.34) 38%, rgba(227,227,227,0.08) 100%)',
          }}
        />

        <a
          href={TILE_PATHS[1]}
          onClick={(e) => handleTileLinkClick(e, 1)}
          aria-label={`Open ${tileHeaders[1].num} ${tileHeaders[1].titleLines.join(' ')} gallery`}
          className="group relative z-10 flex h-full w-full flex-col justify-between p-4 md:p-5 text-left"
        >
          <div className="flex w-full items-start justify-between">
            <div>
              {renderHeaderBadge(1, tileHeaders[1].num, false)}
              <div className="mt-2 transition-transform duration-200 group-hover:translate-x-0.5">
                <BlockText
                  lines={tileHeaders[1].titleLines}
                  height={tile2Open || tile0Open ? 30 : anyOtherOpen ? 28 : 48}
                  color={palette.ink}
                  ariaLabel={tileHeaders[1].titleLines.join(' ')}
                />
              </div>
            </div>
            <ArrowNE
              color={palette.ink}
              className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </div>
        </a>

        <TileCornerBracket />
      </section>

      {/* ================= TILE 03 — WHAT I DO ================= */}
      <section
        data-tile="2"
        aria-label={`${tileHeaders[2].num} ${tileHeaders[2].titleLines.join(' ')}`}
        className="relative overflow-hidden gc-tile-enter"
        style={{
          backgroundColor: palette.tile2,
          animationDelay: '120ms',
          minHeight: isMobile ? (tile2Open ? '520px' : '260px') : undefined,
        }}
      >
        <GiantNumeral
          digit="3"
          color={palette.grey}
          className={`pointer-events-none absolute transition-all duration-500 ${
            tile2Open
              ? 'left-0 top-0 h-full w-auto -translate-x-[58%] opacity-95'
              : tile0Open || tile3Open || tile4Open
                ? 'right-1 bottom-0 h-[44%] w-auto'
                : tile5Open
                  ? 'right-4 bottom-0 h-[85%] w-auto'
                  : 'right-0 bottom-0 h-full w-auto'
          }`}
        />

        {!tile2Open ? (
          <a
            href={TILE_PATHS[2]}
            onClick={(e) => handleTileLinkClick(e, 2)}
            aria-label={`Open ${tileHeaders[2].num} ${tileHeaders[2].titleLines.join(' ')}`}
            className="group relative z-10 flex h-full w-full flex-col justify-between p-4 md:p-5 text-left"
          >
            <div className="flex w-full items-start justify-between">
              <div>
                {renderHeaderBadge(2, tileHeaders[2].num, false)}
                <div className="mt-2 transition-transform duration-200 group-hover:translate-x-0.5">
                  <BlockText
                    lines={tileHeaders[2].titleLines}
                    height={tile0Open ? 30 : anyOtherOpen && !tile5Open ? 28 : 48}
                    color={palette.ink}
                    ariaLabel={tileHeaders[2].titleLines.join(' ')}
                  />
                </div>
              </div>
              <ArrowNE
                color={palette.ink}
                className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </div>

            {!anyOtherOpen && (
              <div className="flex items-end gap-0">
                {content.skills.slice(0, 3).map((pillar) => (
                  <div
                    key={pillar.key}
                    className="flex h-16 w-16 flex-col justify-between p-1.5 md:h-[72px] md:w-[72px]"
                    style={{ backgroundColor: pillar.tileBg, color: pillar.tileFg }}
                  >
                    <BlockText
                      lines={[pillar.key]}
                      height={14}
                      color={pillar.tileFg}
                      ariaLabel={pillar.key}
                    />
                    <span className="text-[7px] font-extrabold uppercase leading-[1.1] tracking-tight">
                      {pillar.title.split(' ').map((word, idx) => (
                        <span key={idx} className="block">
                          {word}
                        </span>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </a>
        ) : (
          <div className="relative z-10 flex h-full w-full flex-col justify-between overflow-y-auto gc-scroll p-6 md:pl-32 md:pr-12 md:py-10 lg:pl-44 lg:pr-16 lg:py-12 gc-content-enter">
            <div className="absolute right-5 top-5 z-20 flex items-center gap-2">
              {renderSectionEditButton('skills', '03 Skills')}
              <button
                type="button"
                onClick={() => onSelectTile(null)}
                aria-label="Close 03 What I Do"
                className="flex h-10 w-10 items-center justify-center text-[#0A0A0A] transition-transform hover:scale-110"
              >
                <CrossClose className="h-4 w-4" />
              </button>
            </div>

            <div>
              {renderHeaderBadge(2, tileHeaders[2].num, true)}
              <div className="mt-2">
                <BlockText
                  lines={tileHeaders[2].titleLines}
                  height={isMobile ? 42 : 56}
                  color={palette.ink}
                  ariaLabel={tileHeaders[2].titleLines.join(' ')}
                />
              </div>
            </div>

            <div className="my-8 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
              {content.skills.map((pillar, i) => (
                <div
                  key={`${pillar.key}-${i}`}
                  className="flex flex-col border-t-[3px] border-[#0A0A0A] pt-4 text-[#0A0A0A]"
                >
                  <span className="mb-1.5 text-[11px] font-semibold text-[#0A0A0A]">
                    {pillar.prefix}
                  </span>
                  <h2 className="mb-4 text-2xl font-black uppercase leading-[0.98] tracking-tight md:text-[26px]">
                    {pillar.title.split(' ').map((word, idx) => (
                      <span key={idx} className="block">
                        {word}
                      </span>
                    ))}
                  </h2>
                  <p className="mb-5 text-sm font-medium leading-relaxed text-[#0A0A0A]/90">
                    {pillar.shortDesc}
                  </p>
                  <p className="mb-6 text-xs font-medium leading-relaxed text-[#0A0A0A]/80">
                    {pillar.fullDesc}
                  </p>
                  <div className="mt-auto border-t-[2px] border-[#0A0A0A] pt-3">
                    <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-[11px] font-black uppercase tracking-wide text-[#0A0A0A]">
                      {pillar.tools.map((tool) => (
                        <span
                          key={tool}
                          className="inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <span
                            className="inline-block h-1.5 w-1.5 bg-[#0A0A0A]"
                            aria-hidden="true"
                          />
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!tile2Open && <TileCornerBracket />}
      </section>

      {/* ================= TILE 04 — MY JOURNEY ================= */}
      <section
        data-tile="3"
        aria-label={`${tileHeaders[3].num} ${tileHeaders[3].titleLines.join(' ')}`}
        className="relative overflow-hidden gc-tile-enter"
        style={{
          backgroundColor: palette.tile3,
          animationDelay: '180ms',
          minHeight: isMobile ? (tile3Open ? '520px' : '260px') : undefined,
        }}
      >
        <GiantNumeral
          digit="4"
          color={palette.grey}
          className={`pointer-events-none absolute transition-all duration-500 ${
            tile3Open
              ? 'left-0 top-0 h-full w-auto -translate-x-[60%] opacity-95'
              : tile0Open
                ? 'right-10 bottom-0 h-[85%] w-auto'
                : tile4Open || tile5Open
                  ? 'right-1 bottom-2 h-[34%] w-auto'
                  : 'right-0 bottom-0 h-full w-auto'
          }`}
        />

        {!tile3Open ? (
          <a
            href={TILE_PATHS[3]}
            onClick={(e) => handleTileLinkClick(e, 3)}
            aria-label={`Open ${tileHeaders[3].num} ${tileHeaders[3].titleLines.join(' ')}`}
            className="group relative z-10 flex h-full w-full flex-col justify-between p-4 md:p-5 text-left"
          >
            <div className="flex w-full items-start justify-between">
              <div>
                {renderHeaderBadge(3, tileHeaders[3].num, false)}
                <div className="mt-2 transition-transform duration-200 group-hover:translate-x-0.5">
                  <BlockText
                    lines={tileHeaders[3].titleLines}
                    height={tile0Open ? 32 : anyOtherOpen ? 28 : 48}
                    color={palette.ink}
                    ariaLabel={tileHeaders[3].titleLines.join(' ')}
                  />
                </div>
              </div>
              <ArrowNE
                color={palette.ink}
                className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </div>

            {!anyOtherOpen && (
              <div className="w-full max-w-[300px]">
                <div className="mb-1.5 flex items-center">
                  <span className="h-[1.5px] flex-1 bg-[#0A0A0A]" />
                  <span className="ml-0.5 text-xs font-bold leading-none text-[#0A0A0A]">
                    →
                  </span>
                </div>
                <div className="flex items-start justify-between gap-2 text-[#0A0A0A]">
                  {content.journey.map((stage) => (
                    <div key={stage.id} className="min-w-0">
                      <span
                        className="inline-block text-xs font-extrabold leading-tight"
                        style={
                          stage.highlight
                            ? { backgroundColor: palette.tile0, padding: '2px 6px' }
                            : undefined
                        }
                      >
                        {stage.shortTitle}
                      </span>
                      <span className="mt-0.5 block text-[9px] font-semibold leading-tight text-[#0A0A0A]/80">
                        {stage.shortMeta}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </a>
        ) : (
          <div className="relative z-10 flex h-full w-full flex-col justify-between overflow-y-auto gc-scroll p-6 md:pl-36 md:pr-12 md:py-10 lg:pl-48 lg:pr-14 lg:py-12 gc-content-enter">
            <div className="absolute right-5 top-5 z-20 flex items-center gap-2">
              {renderSectionEditButton('journey', '04 Journey')}
              <button
                type="button"
                onClick={() => onSelectTile(null)}
                aria-label="Close 04 My Journey"
                className="flex h-10 w-10 items-center justify-center text-[#0A0A0A] transition-transform hover:scale-110"
              >
                <CrossClose className="h-4 w-4" />
              </button>
            </div>

            <div>
              {renderHeaderBadge(3, tileHeaders[3].num, true)}
              <div className="mt-2">
                <BlockText
                  lines={tileHeaders[3].titleLines}
                  height={isMobile ? 42 : 56}
                  color={palette.ink}
                  ariaLabel={tileHeaders[3].titleLines.join(' ')}
                />
              </div>
            </div>

            <div className="my-6 grid grid-cols-1 gap-6 md:grid-cols-4 md:gap-4">
              {content.journey.map((stage) => {
                const isSelected = selectedJourneyId === stage.id;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setSelectedJourneyId(stage.id)}
                    className="group flex flex-col text-left text-[#0A0A0A]"
                  >
                    <span
                      className="mb-2 inline-block self-start px-1 py-0.5 text-[10px] font-extrabold uppercase tracking-wider"
                      style={isSelected ? { backgroundColor: palette.tile0 } : undefined}
                    >
                      {stage.kicker}
                    </span>
                    <div className="mb-3 flex w-full items-center">
                      <span
                        className="h-3 w-3 shrink-0 transition-colors"
                        style={{
                          backgroundColor: isSelected ? palette.tile0 : palette.ink,
                        }}
                      />
                      <span className="h-[1.5px] flex-1 bg-[#0A0A0A]" />
                    </div>
                    <h2
                      className={`mb-2 text-lg md:text-xl font-black uppercase leading-[1.02] tracking-tight transition-colors ${
                        isSelected ? 'px-1.5 py-1' : 'group-hover:underline'
                      }`}
                      style={isSelected ? { backgroundColor: palette.tile0 } : undefined}
                    >
                      {stage.title}
                    </h2>
                    <p className="mb-2 text-xs font-bold text-[#0A0A0A]">{stage.subtitle}</p>
                    <p
                      className={`text-xs leading-relaxed transition-opacity ${
                        isSelected ? 'opacity-100 font-medium' : 'opacity-75'
                      }`}
                    >
                      {stage.description}{' '}
                      {stage.link && isSelected && (
                        <a
                          href={stage.link.href}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-0.5 font-extrabold underline"
                        >
                          {stage.link.label}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => onSelectTile(5)}
                className="inline-flex h-10 items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0A0A0A] transition-transform hover:translate-x-1"
              >
                <span>{content.journeyNextStopLabel}</span>
              </button>
            </div>
          </div>
        )}

        {!tile3Open && <TileCornerBracket />}
      </section>

      {/* ================= TILE 05 — WHAT'S NEXT ================= */}
      <section
        data-tile="4"
        aria-label={`${tileHeaders[4].num} ${tileHeaders[4].titleLines.join(' ')}`}
        className="relative overflow-hidden gc-tile-enter"
        style={{
          backgroundColor: palette.tile4,
          animationDelay: '240ms',
          minHeight: isMobile ? (tile4Open ? '420px' : '260px') : undefined,
        }}
      >
        <GiantNumeral
          digit="5"
          color={palette.grey}
          className={`pointer-events-none absolute transition-all duration-500 ${
            tile4Open
              ? 'left-0 top-0 h-full w-auto -translate-x-[58%] opacity-95'
              : tile0Open || tile2Open
                ? 'right-1 bottom-0 h-[86%] w-auto'
                : tile3Open || tile5Open
                  ? 'right-2 bottom-2 h-[34%] w-auto'
                  : 'right-0 bottom-0 h-full w-auto'
          }`}
        />

        {!tile4Open ? (
          <a
            href={TILE_PATHS[4]}
            onClick={(e) => handleTileLinkClick(e, 4)}
            aria-label={`Open ${tileHeaders[4].num} ${tileHeaders[4].titleLines.join(' ')}`}
            className="group relative z-10 flex h-full w-full flex-col justify-between p-4 md:p-5 text-left"
          >
            <div className="flex w-full items-start justify-between">
              <div>
                {renderHeaderBadge(4, tileHeaders[4].num, false)}
                <div className="mt-2 transition-transform duration-200 group-hover:translate-x-0.5">
                  <BlockText
                    lines={tileHeaders[4].titleLines}
                    height={anyOtherOpen ? 28 : 48}
                    color={palette.ink}
                    ariaLabel={tileHeaders[4].titleLines.join(' ')}
                  />
                </div>
              </div>
              <ArrowNE
                color={palette.ink}
                className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </div>

            {!anyOtherOpen && (
              <div className="text-xl md:text-2xl font-extrabold tracking-tight text-[#0A0A0A]">
                {content.whatsNext.teaserPrefix}{' '}
                <span
                  className="inline-block px-1.5 pb-0.5 leading-none"
                  style={{ backgroundColor: palette.tile2 }}
                >
                  {content.whatsNext.teaserEllipsis}
                </span>
              </div>
            )}
          </a>
        ) : (
          <div className="relative z-10 flex h-full w-full flex-col justify-between overflow-y-auto gc-scroll p-6 md:pl-36 md:pr-12 md:py-10 lg:pl-48 lg:pr-16 lg:py-12 gc-content-enter">
            <div className="absolute right-5 top-5 z-20 flex items-center gap-2">
              {renderSectionEditButton('next', '05 Next')}
              <button
                type="button"
                onClick={() => onSelectTile(null)}
                aria-label="Close 05 What's Next"
                className="flex h-10 w-10 items-center justify-center text-[#0A0A0A] transition-transform hover:scale-110"
              >
                <CrossClose className="h-4 w-4" />
              </button>
            </div>

            <div>
              {renderHeaderBadge(4, tileHeaders[4].num, true)}
              <div className="mt-2">
                <BlockText
                  lines={tileHeaders[4].titleLines}
                  height={isMobile ? 42 : 56}
                  color={palette.ink}
                  ariaLabel={tileHeaders[4].titleLines.join(' ')}
                />
              </div>
            </div>

            <div className="my-6 max-w-2xl">
              <p className="text-[28px] md:text-[42px] lg:text-[48px] font-bold leading-[1.14] tracking-[-0.03em] text-[#0A0A0A]">
                {content.whatsNext.leadPrefix}{' '}
                <span
                  className="inline-block px-2 pb-0.5"
                  style={{ backgroundColor: palette.tile2 }}
                >
                  {content.whatsNext.highlight}
                </span>
                ,{' '}
                <span className="line-through decoration-[3px] decoration-[#0A0A0A]">
                  {content.whatsNext.strikethrough}
                </span>
              </p>
            </div>

            <div className="max-w-xl space-y-5 pb-2">
              <p className="text-base md:text-lg font-medium text-[#0A0A0A]">
                {content.whatsNext.intro}
              </p>

              <button
                type="button"
                onClick={() => setNextExpanded((v) => !v)}
                aria-expanded={nextExpanded}
                className="inline-flex h-11 items-center border-[1.5px] border-[#0A0A0A] px-5 text-xs font-extrabold uppercase tracking-widest text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A] hover:text-white"
              >
                {nextExpanded
                  ? content.whatsNext.readLessLabel
                  : content.whatsNext.readMoreLabel}
              </button>

              {nextExpanded && (
                <div className="border-t-2 border-[#0A0A0A] pt-4 gc-content-enter">
                  <p className="mb-1.5 text-[11px] font-black uppercase tracking-widest text-[#0A0A0A]">
                    {content.whatsNext.moreTitle}
                  </p>
                  <p className="text-sm md:text-base font-medium leading-relaxed text-[#0A0A0A]">
                    {content.whatsNext.moreBody}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {!tile4Open && <TileCornerBracket />}
      </section>

      {/* ================= TILE 06 — CONTACT (CHECKERBOARD) ================= */}
      <section
        data-tile="5"
        aria-label={`${tileHeaders[5].num} ${tileHeaders[5].titleLines.join(' ')}`}
        className="relative overflow-hidden gc-checker gc-tile-enter"
        style={{
          animationDelay: '300ms',
          minHeight: isMobile ? (tile5Open ? '440px' : '240px') : undefined,
        }}
      >
        {!tile5Open ? (
          <a
            href={TILE_PATHS[5]}
            onClick={(e) => handleTileLinkClick(e, 5)}
            aria-label={`Open ${tileHeaders[5].num} ${tileHeaders[5].titleLines.join(' ')}`}
            className="group relative z-10 flex h-full w-full flex-col justify-between p-4 md:p-5 text-left"
          >
            <div className="flex w-full items-start justify-between">
              <div>
                {renderHeaderBadge(5, tileHeaders[5].num, false)}
                <div className="mt-2 transition-transform duration-200 group-hover:translate-x-0.5">
                  <BlockText
                    lines={tileHeaders[5].titleLines}
                    height={anyOtherOpen ? 22 : 34}
                    color={palette.ink}
                    ariaLabel={tileHeaders[5].titleLines.join(' ')}
                  />
                </div>
              </div>
              <ArrowNE
                color={palette.ink}
                className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </div>

            {!anyOtherOpen && (
              <div
                className="inline-flex items-center gap-3 self-start px-3 py-1.5 text-2xl md:text-4xl font-extrabold tracking-tight text-[#0A0A0A] transition-transform duration-200 group-hover:translate-x-1"
                style={{ backgroundColor: palette.grey }}
              >
                <span>{content.contact.teaserCta}</span>
                <ArrowRightBold className="h-6 w-6 md:h-7 md:w-7" />
              </div>
            )}
          </a>
        ) : (
          <div className="relative z-10 flex h-full w-full flex-col justify-between overflow-y-auto gc-scroll p-6 md:p-8 lg:p-10 gc-content-enter">
            <div className="absolute right-5 top-5 z-20 flex items-center gap-2">
              {renderSectionEditButton('contact', '06 Contact')}
              <button
                type="button"
                onClick={() => onSelectTile(null)}
                aria-label="Close 06 Contact"
                className="flex h-10 w-10 items-center justify-center text-[#0A0A0A] transition-colors hover:bg-white"
                style={{ backgroundColor: palette.grey }}
              >
                <CrossClose className="h-4 w-4" />
              </button>
            </div>

            <div>
              {renderHeaderBadge(5, tileHeaders[5].num, true)}
              <div className="mt-2">
                <BlockText
                  lines={tileHeaders[5].titleLines}
                  height={isMobile ? 32 : 42}
                  color={palette.ink}
                  ariaLabel={tileHeaders[5].titleLines.join(' ')}
                />
              </div>
            </div>

            <div className="my-6 space-y-4">
              <div className="inline-block px-3 py-2" style={{ backgroundColor: palette.grey }}>
                <p className="text-5xl md:text-7xl font-black leading-[0.94] tracking-[-0.04em] text-[#0A0A0A]">
                  {content.contact.headlineLines.map((line, idx) => (
                    <React.Fragment key={idx}>
                      {line}
                      {idx < content.contact.headlineLines.length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </p>
              </div>
              <div>
                <p
                  className="inline-flex items-center gap-2 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0A0A0A]"
                  style={{ backgroundColor: palette.grey }}
                >
                  <span
                    className="inline-block h-2.5 w-2.5 shrink-0"
                    style={{ backgroundColor: palette.tile3 }}
                    aria-hidden="true"
                  />
                  <span>{content.contact.availability}</span>
                </p>
              </div>
            </div>

            <div className="space-y-4 pb-1">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={onOpenEmail}
                  className="flex h-16 items-center justify-center px-6 text-lg font-extrabold text-[#0A0A0A] transition-colors hover:bg-white"
                  style={{ backgroundColor: palette.tile2 }}
                >
                  {content.contact.emailButtonLabel}
                </button>
                <a
                  href={content.contact.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-16 items-center justify-center gap-2 bg-[#0A0A0A] px-6 text-lg font-extrabold text-white transition-colors hover:bg-white hover:text-[#0A0A0A]"
                >
                  <span>{content.contact.instagramButtonLabel}</span>
                  <ArrowNE className="h-4 w-4" />
                </a>
              </div>

              <button
                type="button"
                onClick={onOpenLegal}
                className="inline-block bg-[#0A0A0A] px-3 py-1 text-[11px] font-semibold text-white underline underline-offset-2 transition-colors hover:bg-white hover:text-[#0A0A0A]"
              >
                {content.contact.legalButtonLabel}
              </button>
            </div>
          </div>
        )}

        {!tile5Open && <TileCornerBracket />}
      </section>
    </main>
  );
};
