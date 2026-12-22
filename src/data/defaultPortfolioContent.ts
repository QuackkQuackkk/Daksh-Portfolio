import type { JourneyStage, SkillPillar, WorkItem } from '../utils/portfolioLogic';
import { ALL_WORKS, ARTIST_INFO, JOURNEY_STAGES, SKILL_PILLARS } from './portfolioData';

export interface TileHeaderConfig {
  num: string;
  titleLines: string[];
  bg: string;
}

export interface LegalSection {
  heading: string;
  body: string;
}

export interface PortfolioContent {
  brand: {
    fullName: string;
    role: string;
    location: string;
    wordmarkLines: string[];
  };
  palette: {
    ink: string;
    grey: string;
    tile0: string;
    tile1: string;
    tile2: string;
    tile3: string;
    tile4: string;
    tile5Accent: string;
  };
  tileHeaders: [
    TileHeaderConfig,
    TileHeaderConfig,
    TileHeaderConfig,
    TileHeaderConfig,
    TileHeaderConfig,
    TileHeaderConfig,
  ];
  about: {
    leadPrefix: string;
    highlight1: string;
    connector: string;
    highlight2: string;
    leadSuffix: string;
    intro: string;
    readMoreLabel: string;
    readLessLabel: string;
    moreTitle: string;
    moreBody: string;
  };
  skills: SkillPillar[];
  journey: JourneyStage[];
  journeyNextStopLabel: string;
  whatsNext: {
    teaserPrefix: string;
    teaserEllipsis: string;
    leadPrefix: string;
    highlight: string;
    strikethrough: string;
    intro: string;
    readMoreLabel: string;
    readLessLabel: string;
    moreTitle: string;
    moreBody: string;
  };
  contact: {
    teaserCta: string;
    headlineLines: string[];
    availability: string;
    emailButtonLabel: string;
    email: string;
    instagramButtonLabel: string;
    instagramUrl: string;
    legalButtonLabel: string;
    legalTitle: string;
    legalSections: LegalSection[];
  };
  works: WorkItem[];
}

export const DEFAULT_PORTFOLIO_CONTENT: PortfolioContent = {
  brand: {
    fullName: ARTIST_INFO.fullName,
    role: ARTIST_INFO.role,
    location: ARTIST_INFO.location,
    wordmarkLines: ['GASPARD', 'COURRIER', 'DESIGN'],
  },
  palette: {
    ink: '#0A0A0A',
    grey: '#A9ACB4',
    tile0: '#FF1FCB',
    tile1: '#E3E3E3',
    tile2: '#1592FF',
    tile3: '#00A63C',
    tile4: '#FF4B12',
    tile5Accent: '#FF1FCB',
  },
  tileHeaders: [
    { num: '01', titleLines: ['WHO', 'I AM'], bg: '#FF1FCB' },
    { num: '02', titleLines: ['MY', 'WORK'], bg: '#E3E3E3' },
    { num: '03', titleLines: ['WHAT', 'I DO'], bg: '#1592FF' },
    { num: '04', titleLines: ['MY', 'JOURNEY'], bg: '#00A63C' },
    { num: '05', titleLines: ["WHAT'S", 'NEXT'], bg: '#FF4B12' },
    { num: '06', titleLines: ['CONTACT'], bg: '#FF1FCB' },
  ],
  about: {
    leadPrefix: 'I design',
    highlight1: 'visuals',
    connector: 'and',
    highlight2: 'movement',
    leadSuffix: ' to tell stories and carry ideas.',
    intro:
      "Hey! I'm Gaspard, a creative motion designer with 6 years of professional experience.",
    readMoreLabel: 'READ MORE +',
    readLessLabel: 'READ LESS −',
    moreTitle: 'MORE ABOUT ME',
    moreBody:
      'I also have a real programming background. Equally at home designing, keyframing and coding. Technique always stays in service of the idea: creativity comes first, everything else exists to make it real. Having grown up between France, Australia, Indonesia and Russia, I feel at home in any culture.',
  },
  skills: SKILL_PILLARS.map((s) => ({ ...s, tools: [...s.tools] })),
  journey: JOURNEY_STAGES.map((j) => ({
    ...j,
    link: j.link ? { ...j.link } : undefined,
  })),
  journeyNextStopLabel: 'NEXT STOP: YOUR STUDIO? → 06 CONTACT',
  whatsNext: {
    teaserPrefix: "I'm willing to",
    teaserEllipsis: '...',
    leadPrefix: "I'm willing to",
    highlight: 'build the idea',
    strikethrough: 'not just make it move.',
    intro: "I'm after more than design and motion.",
    readMoreLabel: 'READ MORE +',
    readLessLabel: 'READ LESS −',
    moreTitle: "WHAT I'M LOOKING FOR",
    moreBody:
      "I want to shape the concept, to find the most coherent, most fitting answer to a problem, the one that's right for the client. My skills exist to give me that: the tools and the vision to respond to a brief as clearly and intelligently as possible.",
  },
  contact: {
    teaserCta: 'Say hello',
    headlineLines: ["Let's get", 'to work.'],
    availability: ARTIST_INFO.availability,
    emailButtonLabel: 'Email',
    email: ARTIST_INFO.email,
    instagramButtonLabel: 'Instagram',
    instagramUrl: ARTIST_INFO.instagramUrl,
    legalButtonLabel: 'Mentions légales & confidentialité',
    legalTitle: 'Mentions légales & confidentialité',
    legalSections: [
      {
        heading: 'Éditeur du site',
        body: `${ARTIST_INFO.fullName} — ${ARTIST_INFO.role}, ${ARTIST_INFO.location}.`,
      },
      {
        heading: 'Propriété intellectuelle',
        body: "L'ensemble des créations, direction artistique, typographies et séquences animées présentées sur ce portfolio sont la propriété exclusive de leurs auteurs et clients respectifs.",
      },
      {
        heading: 'Données personnelles',
        body: 'Ce site ne dépose aucun cookie publicitaire ni traceur tiers. Les messages rédigés via la boîte de dialogue de contact restent locaux dans votre navigateur jusqu’à l’ouverture de votre messagerie.',
      },
    ],
  },
  works: ALL_WORKS.map((w) => ({
    ...w,
    tools: [...w.tools],
    visual: { ...w.visual },
  })),
};
