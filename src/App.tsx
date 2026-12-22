/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Pencil } from 'lucide-react';
import { EmailDialog, LegalDialog } from './components/ContactDialogs';
import {
  PortfolioEditorDrawer,
  type EditorTab,
} from './components/PortfolioEditorDrawer';
import { PortfolioGrid } from './components/PortfolioGrid';
import { CustomCornerCursor } from './components/TileCornerBracket';
import { WorkOverlay } from './components/WorkOverlay';
import {
  DEFAULT_PORTFOLIO_CONTENT,
  type PortfolioContent,
} from './data/defaultPortfolioContent';
import {
  cloneContent,
  mergeWithDefaults,
  PORTFOLIO_STORAGE_KEY,
  serializeContent,
} from './utils/contentStore';
import type { TileId } from './utils/portfolioLogic';

function loadInitialContent(): PortfolioContent {
  try {
    const raw = window.localStorage.getItem(PORTFOLIO_STORAGE_KEY);
    if (!raw) return cloneContent(DEFAULT_PORTFOLIO_CONTENT);
    return mergeWithDefaults(JSON.parse(raw), DEFAULT_PORTFOLIO_CONTENT);
  } catch {
    return cloneContent(DEFAULT_PORTFOLIO_CONTENT);
  }
}

export default function App() {
  const [content, setContent] = useState<PortfolioContent>(loadInitialContent);
  const [activeTile, setActiveTile] = useState<TileId | null>(null);
  const [workOpen, setWorkOpen] = useState(false);
  const [workInitialIndex, setWorkInitialIndex] = useState(0);
  const [emailOpen, setEmailOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<EditorTab>('brand');

  // Persist user edits automatically to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(PORTFOLIO_STORAGE_KEY, serializeContent(content));
    } catch {
      // Ignore quota errors cleanly without interrupting editing
    }
  }, [content]);

  // Sync page title & dynamic theme variables with edited content
  useEffect(() => {
    document.title = `${content.brand.fullName} - ${content.brand.role}`;
    const root = document.documentElement;
    root.style.setProperty('--gc-ink', content.palette.ink);
    root.style.setProperty('--gc-grey', content.palette.grey);
    root.style.setProperty('--gc-magenta', content.palette.tile5Accent);
  }, [content.brand.fullName, content.brand.role, content.palette]);

  // Global keyboard shortcuts (disabled while typing inside editor inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (workOpen || emailOpen || legalOpen) {
        if (e.key === 'Escape') {
          setEmailOpen(false);
          setLegalOpen(false);
        }
        return;
      }

      if (e.key === 'Escape') {
        if (editorOpen) {
          setEditorOpen(false);
        } else {
          setActiveTile(null);
        }
        return;
      }

      if (isTyping || editorOpen) return;

      if (e.key >= '1' && e.key <= '6') {
        const idx = (Number(e.key) - 1) as TileId;
        if (idx === 1) {
          setWorkInitialIndex(0);
          setWorkOpen(true);
        } else {
          setActiveTile((prev) => (prev === idx ? null : idx));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [workOpen, emailOpen, legalOpen, editorOpen]);

  const handleOpenEditor = (tab: EditorTab) => {
    setEditorTab(tab);
    setEditorOpen(true);
  };

  const handleReset = () => {
    const fresh = cloneContent(DEFAULT_PORTFOLIO_CONTENT);
    setContent(fresh);
    try {
      window.localStorage.removeItem(PORTFOLIO_STORAGE_KEY);
    } catch {
      // Ignore storage removal errors
    }
  };

  return (
    <>
      <PortfolioGrid
        content={content}
        activeTile={activeTile}
        onSelectTile={setActiveTile}
        onOpenWork={(idx = 0) => {
          setWorkInitialIndex(idx);
          setWorkOpen(true);
        }}
        onOpenEmail={() => setEmailOpen(true)}
        onOpenLegal={() => setLegalOpen(true)}
        onOpenEditor={handleOpenEditor}
      />

      {/* Clean single floating Edit trigger in bottom-left */}
      {!editorOpen && !workOpen && !emailOpen && !legalOpen && (
        <button
          type="button"
          onClick={() => handleOpenEditor('brand')}
          aria-label="Edit portfolio content"
          className="fixed top-3 left-1/2 z-40 inline-flex h-9 -translate-x-1/2 items-center gap-1.5 border-2 border-[#0A0A0A] bg-white px-3.5 text-[11px] font-black uppercase tracking-wider text-[#0A0A0A] shadow-md transition-colors hover:bg-[#0A0A0A] hover:text-white"
        >
          <Pencil className="h-3.5 w-3.5" />
          <span>Edit</span>
        </button>
      )}

      <PortfolioEditorDrawer
        open={editorOpen}
        activeTab={editorTab}
        onChangeTab={setEditorTab}
        content={content}
        defaultContent={DEFAULT_PORTFOLIO_CONTENT}
        onChange={setContent}
        onReset={handleReset}
        onClose={() => setEditorOpen(false)}
        onFocusTile={(tile) => setActiveTile(tile)}
        onOpenWorkPreview={(idx) => {
          setEditorOpen(false);
          setWorkInitialIndex(idx);
          setWorkOpen(true);
        }}
      />

      <WorkOverlay
        open={workOpen}
        works={content.works}
        initialWorkIndex={workInitialIndex}
        onClose={() => setWorkOpen(false)}
        onOpenEditor={() => handleOpenEditor('works')}
      />

      <EmailDialog
        open={emailOpen}
        contact={content.contact}
        fullName={content.brand.fullName}
        onClose={() => setEmailOpen(false)}
      />

      <LegalDialog
        open={legalOpen}
        contact={content.contact}
        onClose={() => setLegalOpen(false)}
      />

      {!editorOpen && <CustomCornerCursor />}
    </>
  );
}
