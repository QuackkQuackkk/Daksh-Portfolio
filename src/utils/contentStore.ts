import type { PortfolioContent } from '../data/defaultPortfolioContent';
import type { WorkItem } from './portfolioLogic';

export const PORTFOLIO_STORAGE_KEY = 'gc-portfolio-content-v1';

export function cloneContent(content: PortfolioContent): PortfolioContent {
  return JSON.parse(JSON.stringify(content)) as PortfolioContent;
}

export function parseToolsInput(raw: string): string[] {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function parseLinesInput(raw: string, fallback: string[]): string[] {
  const lines = raw
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  return lines.length > 0 ? lines : fallback;
}

export function mergeWithDefaults(
  raw: unknown,
  defaults: PortfolioContent
): PortfolioContent {
  if (!raw || typeof raw !== 'object') {
    return cloneContent(defaults);
  }
  const src = raw as Partial<PortfolioContent>;
  const base = cloneContent(defaults);

  return {
    brand: {
      fullName:
        typeof src.brand?.fullName === 'string'
          ? src.brand.fullName
          : base.brand.fullName,
      role: typeof src.brand?.role === 'string' ? src.brand.role : base.brand.role,
      location:
        typeof src.brand?.location === 'string'
          ? src.brand.location
          : base.brand.location,
      wordmarkLines:
        Array.isArray(src.brand?.wordmarkLines) && src.brand.wordmarkLines.length > 0
          ? src.brand.wordmarkLines.map(String)
          : base.brand.wordmarkLines,
    },
    palette: {
      ...base.palette,
      ...(src.palette && typeof src.palette === 'object' ? src.palette : {}),
    },
    tileHeaders:
      Array.isArray(src.tileHeaders) && src.tileHeaders.length === 6
        ? (src.tileHeaders.map((t, i) => ({
            num: typeof t?.num === 'string' ? t.num : base.tileHeaders[i].num,
            titleLines:
              Array.isArray(t?.titleLines) && t.titleLines.length > 0
                ? t.titleLines.map(String)
                : base.tileHeaders[i].titleLines,
            bg: typeof t?.bg === 'string' ? t.bg : base.tileHeaders[i].bg,
          })) as PortfolioContent['tileHeaders'])
        : base.tileHeaders,
    about: {
      ...base.about,
      ...(src.about && typeof src.about === 'object' ? src.about : {}),
    },
    skills:
      Array.isArray(src.skills) && src.skills.length > 0
        ? src.skills.map((s, i) => ({
            ...base.skills[i % base.skills.length],
            ...s,
            tools: Array.isArray(s?.tools)
              ? s.tools.map(String)
              : base.skills[i % base.skills.length].tools,
          }))
        : base.skills,
    journey:
      Array.isArray(src.journey) && src.journey.length > 0
        ? src.journey.map((j, i) => {
            const merged = {
              ...base.journey[i % base.journey.length],
              ...j,
            };
            if (merged.link?.href?.includes('gedeon.com')) {
              delete merged.link;
            }
            return merged;
          })
        : base.journey,
    journeyNextStopLabel:
      typeof src.journeyNextStopLabel === 'string'
        ? src.journeyNextStopLabel
        : base.journeyNextStopLabel,
    whatsNext: {
      ...base.whatsNext,
      ...(src.whatsNext && typeof src.whatsNext === 'object' ? src.whatsNext : {}),
    },
    contact: {
      ...base.contact,
      ...(src.contact && typeof src.contact === 'object' ? src.contact : {}),
      headlineLines:
        Array.isArray(src.contact?.headlineLines) &&
        src.contact.headlineLines.length > 0
          ? src.contact.headlineLines.map(String)
          : base.contact.headlineLines,
      legalSections:
        Array.isArray(src.contact?.legalSections) &&
        src.contact.legalSections.length > 0
          ? src.contact.legalSections.map((sec) => ({
              heading: String(sec?.heading ?? ''),
              body: String(sec?.body ?? ''),
            }))
          : base.contact.legalSections,
    },
    works:
      Array.isArray(src.works) && src.works.length > 0
        ? src.works.map((w, i) => ({
            ...base.works[i % base.works.length],
            ...w,
            tools: Array.isArray(w?.tools) ? w.tools.map(String) : [],
            visual:
              w?.visual && typeof w.visual === 'object'
                ? {
                    ...base.works[i % base.works.length].visual,
                    ...w.visual,
                  }
                : base.works[i % base.works.length].visual,
          }))
        : base.works,
  };
}

export function serializeContent(content: PortfolioContent): string {
  return JSON.stringify(content, null, 2);
}

export function parseContentJson(
  jsonText: string,
  defaults: PortfolioContent
): { ok: true; content: PortfolioContent } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'JSON file must contain an object at the top level.' };
    }
    return { ok: true, content: mergeWithDefaults(parsed, defaults) };
  } catch {
    return { ok: false, error: 'Invalid JSON syntax. Please check the file and try again.' };
  }
}

export function createNewWorkItem(existingCount: number): WorkItem {
  const palettes: WorkItem['visual'][] = [
    { bg: '#FF1FCB', fg: '#0A0A0A', accent: '#FAFAFA', secondary: '#0A0A0A', pattern: 'blocks' },
    { bg: '#1592FF', fg: '#FAFAFA', accent: '#FF4B12', secondary: '#0A0A0A', pattern: 'prism' },
    { bg: '#00A63C', fg: '#0A0A0A', accent: '#FF1FCB', secondary: '#FAFAFA', pattern: 'rings' },
    { bg: '#FF4B12', fg: '#0A0A0A', accent: '#E3E3E3', secondary: '#0A0A0A', pattern: 'grid' },
  ];
  return {
    id: `project-${Date.now()}-${existingCount}`,
    title: 'NEW PROJECT',
    year: String(new Date().getFullYear()),
    context: 'Personal project',
    role: 'Concept, Design, Animation',
    tools: ['AE', 'C4D'],
    description: 'Describe your concept, creative direction, and outcome here.',
    category: 'personal',
    featured: true,
    durationSec: 18,
    visual: palettes[existingCount % palettes.length],
  };
}

export function updateWorkById(
  works: WorkItem[],
  id: string,
  patch: Partial<WorkItem>
): WorkItem[] {
  return works.map((item) => (item.id === id ? { ...item, ...patch } : item));
}

export function deleteWorkById(works: WorkItem[], id: string): WorkItem[] {
  return works.filter((item) => item.id !== id);
}

export function getFeaturedWorks(works: WorkItem[]): WorkItem[] {
  const featured = works.filter((w) => w.featured);
  return featured.length > 0 ? featured : works;
}
