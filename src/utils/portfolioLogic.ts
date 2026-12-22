export type TileId = 0 | 1 | 2 | 3 | 4 | 5;

export type WorkCategory = 'all' | 'personal' | 'broadcast' | 'commercial';

export type WorkVisualTheme = {
  bg: string;
  fg: string;
  accent: string;
  secondary: string;
  pattern: 'blocks' | 'rings' | 'stripes' | 'cross' | 'prism' | 'wave' | 'grid';
};

export interface WorkItem {
  id: string;
  title: string;
  year: string;
  context: string;
  role: string;
  tools: string[];
  description: string;
  category: Exclude<WorkCategory, 'all'>;
  featured: boolean;
  durationSec: number;
  image?: string;
  visual: WorkVisualTheme;
}

export interface SkillPillar {
  key: 'C' | 'M' | 'T';
  prefix: string;
  title: string;
  tileBg: string;
  tileFg: string;
  shortDesc: string;
  fullDesc: string;
  tools: string[];
}

export interface JourneyStage {
  id: string;
  shortTitle: string;
  shortMeta: string;
  kicker: string;
  title: string;
  subtitle: string;
  description: string;
  link?: {
    label: string;
    href: string;
  };
  highlight?: boolean;
}

export interface GridTracks {
  columns: string;
  rows: string;
}

/**
 * Computes CSS grid track sizes for the rigid 3x2 accordion layout.
 * Mirrors the exact visual proportions of gaspardcourrier.com when
 * each panel expands into the focal zone.
 */
export function getGridTracks(activeTile: TileId | null): GridTracks {
  if (activeTile === null || activeTile === 1) {
    return {
      columns: '1fr 1fr 1fr',
      rows: '1fr 1fr',
    };
  }

  switch (activeTile) {
    case 0:
      return {
        columns: '4.15fr 1fr 1fr',
        rows: '4.15fr 1fr',
      };
    case 2:
      return {
        columns: '1fr 1fr 4.15fr',
        rows: '4.15fr 1fr',
      };
    case 3:
      return {
        columns: '4.15fr 1fr 1fr',
        rows: '1fr 4.15fr',
      };
    case 4:
      return {
        columns: '1fr 4.15fr 1fr',
        rows: '1fr 4.15fr',
      };
    case 5:
      return {
        columns: '1fr 1fr 4.15fr',
        rows: '1fr 4.15fr',
      };
    default:
      return {
        columns: '1fr 1fr 1fr',
        rows: '1fr 1fr',
      };
  }
}

export function nextWorkIndex(current: number, total: number): number {
  if (total <= 0) return 0;
  return (current + 1) % total;
}

export function prevWorkIndex(current: number, total: number): number {
  if (total <= 0) return 0;
  return (current - 1 + total) % total;
}

export function formatSlideCounter(index: number, total: number): string {
  const safeTotal = Math.max(0, total);
  const safeIdx = safeTotal === 0 ? 0 : (index % safeTotal + safeTotal) % safeTotal;
  const currentStr = String(safeTotal === 0 ? 0 : safeIdx + 1).padStart(2, '0');
  const totalStr = String(safeTotal).padStart(2, '0');
  return `${currentStr} / ${totalStr}`;
}

export function filterWorks(works: WorkItem[], category: WorkCategory): WorkItem[] {
  if (category === 'all') return works;
  return works.filter((work) => work.category === category);
}

export function formatTimecode(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getTileBadgeAccent(tileId: TileId): { bg: string; fg: string } {
  switch (tileId) {
    case 0:
      return { bg: '#FF4B12', fg: '#0A0A0A' };
    case 1:
      return { bg: '#FF1FCB', fg: '#0A0A0A' };
    case 2:
      return { bg: '#FF1FCB', fg: '#0A0A0A' };
    case 3:
      return { bg: '#FF1FCB', fg: '#0A0A0A' };
    case 4:
      return { bg: '#1592FF', fg: '#0A0A0A' };
    case 5:
      return { bg: '#00A63C', fg: '#0A0A0A' };
  }
}

export function buildWorkMetaLine(work: WorkItem): string {
  return [work.year, work.context, work.role, ...work.tools].filter(Boolean).join(' · ');
}

export function validateContactBrief(name: string, email: string, message: string): {
  valid: boolean;
  errors: Partial<Record<'name' | 'email' | 'message', string>>;
} {
  const errors: Partial<Record<'name' | 'email' | 'message', string>> = {};
  if (name.trim().length < 2) {
    errors.name = 'Please enter your name.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (message.trim().length < 10) {
    errors.message = 'Please add a short note (at least 10 characters).';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
