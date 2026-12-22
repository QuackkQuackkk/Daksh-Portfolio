import React, { useRef, useState } from 'react';
import { Download, Plus, RotateCcw, Trash2, Upload } from 'lucide-react';
import type { PortfolioContent } from '../data/defaultPortfolioContent';
import {
  createNewWorkItem,
  deleteWorkById,
  parseContentJson,
  parseLinesInput,
  parseToolsInput,
  serializeContent,
  updateWorkById,
} from '../utils/contentStore';
import type { WorkCategory, WorkVisualTheme } from '../utils/portfolioLogic';
import { CrossClose } from './BlockGlyphs';

export type EditorTab =
  | 'brand'
  | 'about'
  | 'works'
  | 'skills'
  | 'journey'
  | 'next'
  | 'contact';

interface PortfolioEditorDrawerProps {
  open: boolean;
  activeTab: EditorTab;
  onChangeTab: (tab: EditorTab) => void;
  content: PortfolioContent;
  defaultContent: PortfolioContent;
  onChange: (next: PortfolioContent) => void;
  onReset: () => void;
  onClose: () => void;
  onFocusTile: (tile: 0 | 2 | 3 | 4 | 5 | null) => void;
  onOpenWorkPreview: (index: number) => void;
}

const TABS: Array<{ id: EditorTab; label: string; tile?: 0 | 2 | 3 | 4 | 5 | null }> = [
  { id: 'brand', label: 'Brand', tile: null },
  { id: 'about', label: '01 About', tile: 0 },
  { id: 'works', label: '02 Works', tile: null },
  { id: 'skills', label: '03 Skills', tile: 2 },
  { id: 'journey', label: '04 Journey', tile: 3 },
  { id: 'next', label: '05 Next', tile: 4 },
  { id: 'contact', label: '06 Contact', tile: 5 },
];

const PATTERNS: WorkVisualTheme['pattern'][] = [
  'blocks',
  'rings',
  'stripes',
  'cross',
  'prism',
  'wave',
  'grid',
];

const FieldLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <label className="mb-1 block text-[10px] font-black uppercase tracking-widest text-[#1A1A1A]">
    {children}
  </label>
);

const TextInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
  <input
    {...props}
    className={`w-full border-2 border-[#0A0A0A] bg-white px-2.5 py-2 text-xs font-semibold text-[#0A0A0A] outline-none focus:border-[#1592FF] ${props.className ?? ''}`}
  />
);

const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => (
  <textarea
    {...props}
    className={`w-full border-2 border-[#0A0A0A] bg-white px-2.5 py-2 text-xs font-medium leading-relaxed text-[#0A0A0A] outline-none focus:border-[#1592FF] ${props.className ?? ''}`}
  />
);

export const PortfolioEditorDrawer: React.FC<PortfolioEditorDrawerProps> = ({
  open,
  activeTab,
  onChangeTab,
  content,
  defaultContent,
  onChange,
  onReset,
  onClose,
  onFocusTile,
  onOpenWorkPreview,
}) => {
  const [selectedWorkId, setSelectedWorkId] = useState<string>(content.works[0]?.id ?? '');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const workImageRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const showStatus = (msg: string) => {
    setErrorMessage(null);
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage((cur) => (cur === msg ? null : cur)), 2800);
  };

  const handleTabClick = (tab: (typeof TABS)[number]) => {
    onChangeTab(tab.id);
    if (tab.tile !== undefined) {
      onFocusTile(tab.tile);
    }
  };

  const handleExport = () => {
    const blob = new Blob([serializeContent(content)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio-content.json';
    a.click();
    URL.revokeObjectURL(url);
    showStatus('Exported portfolio JSON');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = parseContentJson(String(reader.result ?? ''), defaultContent);
      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }
      onChange(result.content);
      setSelectedWorkId(result.content.works[0]?.id ?? '');
      showStatus('Imported portfolio JSON');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const selectedWork =
    content.works.find((w) => w.id === selectedWorkId) ?? content.works[0];

  const handleWorkImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedWork) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Resize to keep localStorage footprint well below quota
        const maxW = 1280;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        onChange({
          ...content,
          works: updateWorkById(content.works, selectedWork.id, { image: dataUrl }),
        });
        showStatus('Image updated');
      };
      img.src = String(reader.result ?? '');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <aside
      aria-label="Portfolio Editor"
      className="fixed inset-y-0 right-0 z-[70] flex w-full max-w-[440px] flex-col border-l-[3px] border-[#0A0A0A] bg-[#F0F0F0] text-[#0A0A0A] shadow-2xl gc-content-enter"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b-2 border-[#0A0A0A] bg-[#0A0A0A] px-4 py-3 text-white">
        <div className="min-w-0">
          <h2 className="text-sm font-black uppercase tracking-wider leading-none">
            Edit Portfolio
          </h2>
          <p className="mt-1 text-[10px] font-semibold text-white/75">
            Changes save automatically in this browser
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close editor"
          className="flex h-9 w-9 shrink-0 items-center justify-center bg-white text-[#0A0A0A] transition-colors hover:bg-[#FF1FCB]"
        >
          <CrossClose className="h-4 w-4" />
        </button>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-1 border-b-2 border-[#0A0A0A] bg-[#E3E3E3] p-2">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabClick(tab)}
              className={`border border-[#0A0A0A] px-2.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wide transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#0A0A0A] text-white'
                  : 'bg-white text-[#0A0A0A] hover:bg-[#FF1FCB]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Feedback Banner */}
      {(statusMessage || errorMessage) && (
        <div
          className={`border-b-2 border-[#0A0A0A] px-4 py-2 text-xs font-bold ${
            errorMessage ? 'bg-[#FF4B12] text-[#0A0A0A]' : 'bg-[#00A63C] text-[#0A0A0A]'
          }`}
        >
          {errorMessage ?? statusMessage}
        </div>
      )}

      {/* Scrollable Editor Body */}
      <div className="gc-scroll flex-1 overflow-y-auto p-4 space-y-5">
        {/* ================= BRAND & COLORS ================= */}
        {activeTab === 'brand' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <FieldLabel>Full Name</FieldLabel>
                <TextInput
                  aria-label="Full Name"
                  value={content.brand.fullName}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      brand: { ...content.brand, fullName: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <FieldLabel>Role / Title</FieldLabel>
                <TextInput
                  aria-label="Role"
                  value={content.brand.role}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      brand: { ...content.brand, role: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div>
              <FieldLabel>Location</FieldLabel>
              <TextInput
                aria-label="Location"
                value={content.brand.location}
                onChange={(e) =>
                  onChange({
                    ...content,
                    brand: { ...content.brand, location: e.target.value },
                  })
                }
              />
            </div>

            <div>
              <FieldLabel>Bottom-Left Stacked Wordmark (1 line per row)</FieldLabel>
              <TextArea
                rows={3}
                aria-label="Wordmark lines"
                value={content.brand.wordmarkLines.join('\n')}
                onChange={(e) =>
                  onChange({
                    ...content,
                    brand: {
                      ...content.brand,
                      wordmarkLines: parseLinesInput(e.target.value, ['NAME']),
                    },
                  })
                }
              />
            </div>

            <div className="border-t-2 border-[#0A0A0A] pt-4 space-y-3">
              <p className="text-[11px] font-black uppercase tracking-wider">
                Tile Headings &amp; Colors
              </p>
              {content.tileHeaders.map((tile, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-[54px_1fr_44px] items-start gap-2 border-2 border-[#0A0A0A] bg-white p-2.5"
                >
                  <div>
                    <FieldLabel>#</FieldLabel>
                    <TextInput
                      aria-label={`Tile ${idx + 1} number`}
                      value={tile.num}
                      onChange={(e) => {
                        const nextHeaders = [...content.tileHeaders] as PortfolioContent['tileHeaders'];
                        nextHeaders[idx] = { ...tile, num: e.target.value };
                        onChange({ ...content, tileHeaders: nextHeaders });
                      }}
                    />
                  </div>
                  <div>
                    <FieldLabel>Lines</FieldLabel>
                    <TextArea
                      rows={2}
                      aria-label={`Tile ${idx + 1} heading`}
                      value={tile.titleLines.join('\n')}
                      onChange={(e) => {
                        const nextHeaders = [...content.tileHeaders] as PortfolioContent['tileHeaders'];
                        nextHeaders[idx] = {
                          ...tile,
                          titleLines: parseLinesInput(e.target.value, [tile.num]),
                        };
                        onChange({ ...content, tileHeaders: nextHeaders });
                      }}
                    />
                  </div>
                  <div>
                    <FieldLabel>Color</FieldLabel>
                    <input
                      type="color"
                      aria-label={`Tile ${idx + 1} background color`}
                      value={tile.bg}
                      onChange={(e) => {
                        const nextHeaders = [...content.tileHeaders] as PortfolioContent['tileHeaders'];
                        nextHeaders[idx] = { ...tile, bg: e.target.value };
                        const nextPalette = { ...content.palette };
                        if (idx === 0) nextPalette.tile0 = e.target.value;
                        if (idx === 1) nextPalette.tile1 = e.target.value;
                        if (idx === 2) nextPalette.tile2 = e.target.value;
                        if (idx === 3) nextPalette.tile3 = e.target.value;
                        if (idx === 4) nextPalette.tile4 = e.target.value;
                        if (idx === 5) nextPalette.tile5Accent = e.target.value;
                        onChange({
                          ...content,
                          tileHeaders: nextHeaders,
                          palette: nextPalette,
                        });
                      }}
                      className="h-9 w-full cursor-pointer border-2 border-[#0A0A0A] bg-white p-0.5"
                    />
                  </div>
                </div>
              ))}

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="flex items-center justify-between border-2 border-[#0A0A0A] bg-white px-3 py-2">
                  <span className="text-[10px] font-black uppercase">Numeral Grey</span>
                  <input
                    type="color"
                    aria-label="Giant numeral color"
                    value={content.palette.grey}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        palette: { ...content.palette, grey: e.target.value },
                      })
                    }
                    className="h-7 w-9 cursor-pointer border border-[#0A0A0A]"
                  />
                </div>
                <div className="flex items-center justify-between border-2 border-[#0A0A0A] bg-white px-3 py-2">
                  <span className="text-[10px] font-black uppercase">Ink / Border</span>
                  <input
                    type="color"
                    aria-label="Ink border color"
                    value={content.palette.ink}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        palette: { ...content.palette, ink: e.target.value },
                      })
                    }
                    className="h-7 w-9 cursor-pointer border border-[#0A0A0A]"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= 01 ABOUT ================= */}
        {activeTab === 'about' && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <FieldLabel>Headline Start</FieldLabel>
                <TextInput
                  aria-label="About headline start"
                  value={content.about.leadPrefix}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      about: { ...content.about, leadPrefix: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <FieldLabel>White Highlight</FieldLabel>
                <TextInput
                  aria-label="About white highlight"
                  value={content.about.highlight1}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      about: { ...content.about, highlight1: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <FieldLabel>Connector</FieldLabel>
                <TextInput
                  aria-label="About connector"
                  value={content.about.connector}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      about: { ...content.about, connector: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <FieldLabel>Accent Highlight</FieldLabel>
                <TextInput
                  aria-label="About accent highlight"
                  value={content.about.highlight2}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      about: { ...content.about, highlight2: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div>
              <FieldLabel>Expanded Ending (shown on Read More)</FieldLabel>
              <TextInput
                aria-label="About expanded ending"
                value={content.about.leadSuffix}
                onChange={(e) =>
                  onChange({
                    ...content,
                    about: { ...content.about, leadSuffix: e.target.value },
                  })
                }
              />
            </div>

            <div>
              <FieldLabel>Short Intro</FieldLabel>
              <TextArea
                rows={3}
                aria-label="About short intro"
                value={content.about.intro}
                onChange={(e) =>
                  onChange({
                    ...content,
                    about: { ...content.about, intro: e.target.value },
                  })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <FieldLabel>More Button</FieldLabel>
                <TextInput
                  value={content.about.readMoreLabel}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      about: { ...content.about, readMoreLabel: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <FieldLabel>Less Button</FieldLabel>
                <TextInput
                  value={content.about.readLessLabel}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      about: { ...content.about, readLessLabel: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div>
              <FieldLabel>Expanded Bio Heading</FieldLabel>
              <TextInput
                value={content.about.moreTitle}
                onChange={(e) =>
                  onChange({
                    ...content,
                    about: { ...content.about, moreTitle: e.target.value },
                  })
                }
              />
            </div>

            <div>
              <FieldLabel>Expanded Bio Body</FieldLabel>
              <TextArea
                rows={5}
                aria-label="About full bio"
                value={content.about.moreBody}
                onChange={(e) =>
                  onChange({
                    ...content,
                    about: { ...content.about, moreBody: e.target.value },
                  })
                }
              />
            </div>
          </div>
        )}

        {/* ================= 02 WORKS ================= */}
        {activeTab === 'works' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black uppercase">
                Projects ({content.works.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  const created = createNewWorkItem(content.works.length);
                  onChange({ ...content, works: [created, ...content.works] });
                  setSelectedWorkId(created.id);
                  showStatus('Added new project');
                }}
                className="inline-flex h-9 items-center gap-1.5 border-2 border-[#0A0A0A] bg-[#00A63C] px-3 text-[11px] font-black uppercase text-[#0A0A0A] hover:bg-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Project</span>
              </button>
            </div>

            <div>
              <FieldLabel>Select Project to Edit</FieldLabel>
              <select
                aria-label="Select project"
                value={selectedWork?.id ?? ''}
                onChange={(e) => setSelectedWorkId(e.target.value)}
                className="w-full border-2 border-[#0A0A0A] bg-white px-2.5 py-2 text-xs font-bold outline-none"
              >
                {content.works.map((w, idx) => (
                  <option key={w.id} value={w.id}>
                    {String(idx + 1).padStart(2, '0')} · {w.title} ({w.year})
                    {w.featured ? ' ★' : ''}
                  </option>
                ))}
              </select>
            </div>

            {selectedWork && (
              <div className="space-y-3 border-2 border-[#0A0A0A] bg-white p-3.5">
                <div>
                  <FieldLabel>Title</FieldLabel>
                  <TextInput
                    aria-label="Project title"
                    value={selectedWork.title}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        works: updateWorkById(content.works, selectedWork.id, {
                          title: e.target.value,
                        }),
                      })
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <FieldLabel>Year</FieldLabel>
                    <TextInput
                      aria-label="Project year"
                      value={selectedWork.year}
                      onChange={(e) =>
                        onChange({
                          ...content,
                          works: updateWorkById(content.works, selectedWork.id, {
                            year: e.target.value,
                          }),
                        })
                      }
                    />
                  </div>
                  <div>
                    <FieldLabel>Category</FieldLabel>
                    <select
                      aria-label="Project category"
                      value={selectedWork.category}
                      onChange={(e) =>
                        onChange({
                          ...content,
                          works: updateWorkById(content.works, selectedWork.id, {
                            category: e.target.value as Exclude<WorkCategory, 'all'>,
                          }),
                        })
                      }
                      className="w-full border-2 border-[#0A0A0A] bg-white px-2 py-2 text-xs font-semibold outline-none"
                    >
                      <option value="personal">Personal</option>
                      <option value="broadcast">Broadcast</option>
                      <option value="commercial">Commercial</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <FieldLabel>Context / Client</FieldLabel>
                    <TextInput
                      value={selectedWork.context}
                      onChange={(e) =>
                        onChange({
                          ...content,
                          works: updateWorkById(content.works, selectedWork.id, {
                            context: e.target.value,
                          }),
                        })
                      }
                    />
                  </div>
                  <div>
                    <FieldLabel>Reel Duration (sec)</FieldLabel>
                    <TextInput
                      type="number"
                      min={4}
                      max={120}
                      value={selectedWork.durationSec}
                      onChange={(e) =>
                        onChange({
                          ...content,
                          works: updateWorkById(content.works, selectedWork.id, {
                            durationSec: Math.max(4, Number(e.target.value) || 16),
                          }),
                        })
                      }
                    />
                  </div>
                </div>

                <div>
                  <FieldLabel>Role</FieldLabel>
                  <TextInput
                    value={selectedWork.role}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        works: updateWorkById(content.works, selectedWork.id, {
                          role: e.target.value,
                        }),
                      })
                    }
                  />
                </div>

                <div>
                  <FieldLabel>Tools (comma-separated)</FieldLabel>
                  <TextInput
                    value={selectedWork.tools.join(', ')}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        works: updateWorkById(content.works, selectedWork.id, {
                          tools: parseToolsInput(e.target.value),
                        }),
                      })
                    }
                  />
                </div>

                <div>
                  <FieldLabel>Description</FieldLabel>
                  <TextArea
                    rows={3}
                    value={selectedWork.description}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        works: updateWorkById(content.works, selectedWork.id, {
                          description: e.target.value,
                        }),
                      })
                    }
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={selectedWork.featured}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        works: updateWorkById(content.works, selectedWork.id, {
                          featured: e.target.checked,
                        }),
                      })
                    }
                    className="h-4 w-4 accent-[#0A0A0A]"
                  />
                  <span>Show in featured Tile 02 carousel</span>
                </label>

                <div className="border-t-2 border-[#0A0A0A] pt-3 space-y-2.5">
                  <FieldLabel>Cover Image URL (optional)</FieldLabel>
                  <TextInput
                    placeholder="https://... or upload below"
                    value={selectedWork.image?.startsWith('data:') ? '' : (selectedWork.image ?? '')}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        works: updateWorkById(content.works, selectedWork.id, {
                          image: e.target.value.trim() || undefined,
                        }),
                      })
                    }
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => workImageRef.current?.click()}
                      className="inline-flex h-9 items-center gap-1.5 border-2 border-[#0A0A0A] bg-[#1592FF] px-3 text-[11px] font-black uppercase text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload Image</span>
                    </button>
                    {selectedWork.image && (
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...content,
                            works: updateWorkById(content.works, selectedWork.id, {
                              image: undefined,
                            }),
                          })
                        }
                        className="inline-flex h-9 items-center border-2 border-[#0A0A0A] bg-white px-3 text-[11px] font-bold uppercase hover:bg-[#E3E3E3]"
                      >
                        Use Poster
                      </button>
                    )}
                    <input
                      ref={workImageRef}
                      type="file"
                      accept="image/*"
                      onChange={handleWorkImageUpload}
                      className="hidden"
                    />
                  </div>

                  {!selectedWork.image && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <FieldLabel>Poster Pattern</FieldLabel>
                        <select
                          value={selectedWork.visual.pattern}
                          onChange={(e) =>
                            onChange({
                              ...content,
                              works: updateWorkById(content.works, selectedWork.id, {
                                visual: {
                                  ...selectedWork.visual,
                                  pattern: e.target.value as WorkVisualTheme['pattern'],
                                },
                              }),
                            })
                          }
                          className="w-full border-2 border-[#0A0A0A] bg-white px-2 py-1.5 text-xs font-semibold"
                        >
                          {PATTERNS.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <div>
                          <FieldLabel>BG</FieldLabel>
                          <input
                            type="color"
                            value={selectedWork.visual.bg}
                            onChange={(e) =>
                              onChange({
                                ...content,
                                works: updateWorkById(content.works, selectedWork.id, {
                                  visual: { ...selectedWork.visual, bg: e.target.value },
                                }),
                              })
                            }
                            className="h-8 w-full border-2 border-[#0A0A0A]"
                          />
                        </div>
                        <div>
                          <FieldLabel>Accent</FieldLabel>
                          <input
                            type="color"
                            value={selectedWork.visual.accent}
                            onChange={(e) =>
                              onChange({
                                ...content,
                                works: updateWorkById(content.works, selectedWork.id, {
                                  visual: { ...selectedWork.visual, accent: e.target.value },
                                }),
                              })
                            }
                            className="h-8 w-full border-2 border-[#0A0A0A]"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 border-t-2 border-[#0A0A0A] pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      const featuredIdx = content.works
                        .filter((w) => w.featured)
                        .findIndex((w) => w.id === selectedWork.id);
                      onOpenWorkPreview(Math.max(0, featuredIdx));
                    }}
                    className="h-9 border-2 border-[#0A0A0A] bg-[#0A0A0A] px-3 text-[11px] font-black uppercase text-white hover:bg-[#FF1FCB] hover:text-[#0A0A0A]"
                  >
                    Preview Gallery
                  </button>
                  {content.works.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const nextWorks = deleteWorkById(content.works, selectedWork.id);
                        onChange({ ...content, works: nextWorks });
                        setSelectedWorkId(nextWorks[0]?.id ?? '');
                        showStatus('Project deleted');
                      }}
                      className="inline-flex h-9 items-center gap-1 border-2 border-[#0A0A0A] bg-[#FF4B12] px-3 text-[11px] font-black uppercase text-[#0A0A0A] hover:bg-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= 03 SKILLS ================= */}
        {activeTab === 'skills' && (
          <div className="space-y-4">
            {content.skills.map((pillar, idx) => (
              <div key={idx} className="space-y-2.5 border-2 border-[#0A0A0A] bg-white p-3.5">
                <div className="grid grid-cols-[54px_1fr_44px_44px] gap-2">
                  <div>
                    <FieldLabel>Key</FieldLabel>
                    <TextInput
                      value={pillar.key}
                      maxLength={1}
                      onChange={(e) => {
                        const next = [...content.skills];
                        next[idx] = {
                          ...pillar,
                          key: (e.target.value.toUpperCase() || pillar.key) as 'C' | 'M' | 'T',
                        };
                        onChange({ ...content, skills: next });
                      }}
                    />
                  </div>
                  <div>
                    <FieldLabel>Prefix</FieldLabel>
                    <TextInput
                      value={pillar.prefix}
                      onChange={(e) => {
                        const next = [...content.skills];
                        next[idx] = { ...pillar, prefix: e.target.value };
                        onChange({ ...content, skills: next });
                      }}
                    />
                  </div>
                  <div>
                    <FieldLabel>BG</FieldLabel>
                    <input
                      type="color"
                      value={pillar.tileBg}
                      onChange={(e) => {
                        const next = [...content.skills];
                        next[idx] = { ...pillar, tileBg: e.target.value };
                        onChange({ ...content, skills: next });
                      }}
                      className="h-9 w-full border-2 border-[#0A0A0A]"
                    />
                  </div>
                  <div>
                    <FieldLabel>Text</FieldLabel>
                    <input
                      type="color"
                      value={pillar.tileFg}
                      onChange={(e) => {
                        const next = [...content.skills];
                        next[idx] = { ...pillar, tileFg: e.target.value };
                        onChange({ ...content, skills: next });
                      }}
                      className="h-9 w-full border-2 border-[#0A0A0A]"
                    />
                  </div>
                </div>
                <div>
                  <FieldLabel>Title</FieldLabel>
                  <TextInput
                    value={pillar.title}
                    onChange={(e) => {
                      const next = [...content.skills];
                      next[idx] = { ...pillar, title: e.target.value };
                      onChange({ ...content, skills: next });
                    }}
                  />
                </div>
                <div>
                  <FieldLabel>Short Summary</FieldLabel>
                  <TextArea
                    rows={2}
                    value={pillar.shortDesc}
                    onChange={(e) => {
                      const next = [...content.skills];
                      next[idx] = { ...pillar, shortDesc: e.target.value };
                      onChange({ ...content, skills: next });
                    }}
                  />
                </div>
                <div>
                  <FieldLabel>Detailed Description</FieldLabel>
                  <TextArea
                    rows={3}
                    value={pillar.fullDesc}
                    onChange={(e) => {
                      const next = [...content.skills];
                      next[idx] = { ...pillar, fullDesc: e.target.value };
                      onChange({ ...content, skills: next });
                    }}
                  />
                </div>
                <div>
                  <FieldLabel>Tools / Skills (comma-separated)</FieldLabel>
                  <TextInput
                    value={pillar.tools.join(', ')}
                    onChange={(e) => {
                      const next = [...content.skills];
                      next[idx] = { ...pillar, tools: parseToolsInput(e.target.value) };
                      onChange({ ...content, skills: next });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ================= 04 JOURNEY ================= */}
        {activeTab === 'journey' && (
          <div className="space-y-4">
            <div>
              <FieldLabel>Bottom Call-to-Action</FieldLabel>
              <TextInput
                value={content.journeyNextStopLabel}
                onChange={(e) =>
                  onChange({ ...content, journeyNextStopLabel: e.target.value })
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase">
                Stages ({content.journey.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  onChange({
                    ...content,
                    journey: [
                      ...content.journey,
                      {
                        id: `stage-${Date.now()}`,
                        shortTitle: 'Step',
                        shortMeta: '2026',
                        kicker: 'NEW STAGE',
                        title: 'YOUR STUDIO',
                        subtitle: 'Role / Location',
                        description: 'Add your experience or education story here.',
                      },
                    ],
                  });
                }}
                className="inline-flex h-8 items-center gap-1 border-2 border-[#0A0A0A] bg-[#00A63C] px-2.5 text-[10px] font-black uppercase hover:bg-white"
              >
                <Plus className="h-3 w-3" />
                <span>Add Stage</span>
              </button>
            </div>

            {content.journey.map((stage, idx) => (
              <div key={stage.id} className="space-y-2 border-2 border-[#0A0A0A] bg-white p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase">Stage {idx + 1}</span>
                  {content.journey.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...content,
                          journey: content.journey.filter((j) => j.id !== stage.id),
                        })
                      }
                      aria-label={`Remove stage ${stage.title}`}
                      className="text-[10px] font-black uppercase text-[#B91C1C] hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <FieldLabel>Mini Label</FieldLabel>
                    <TextInput
                      value={stage.shortTitle}
                      onChange={(e) => {
                        const next = [...content.journey];
                        next[idx] = { ...stage, shortTitle: e.target.value };
                        onChange({ ...content, journey: next });
                      }}
                    />
                  </div>
                  <div>
                    <FieldLabel>Mini Sub</FieldLabel>
                    <TextInput
                      value={stage.shortMeta}
                      onChange={(e) => {
                        const next = [...content.journey];
                        next[idx] = { ...stage, shortMeta: e.target.value };
                        onChange({ ...content, journey: next });
                      }}
                    />
                  </div>
                  <div>
                    <FieldLabel>Kicker / Dates</FieldLabel>
                    <TextInput
                      value={stage.kicker}
                      onChange={(e) => {
                        const next = [...content.journey];
                        next[idx] = { ...stage, kicker: e.target.value };
                        onChange({ ...content, journey: next });
                      }}
                    />
                  </div>
                  <div>
                    <FieldLabel>Subtitle</FieldLabel>
                    <TextInput
                      value={stage.subtitle}
                      onChange={(e) => {
                        const next = [...content.journey];
                        next[idx] = { ...stage, subtitle: e.target.value };
                        onChange({ ...content, journey: next });
                      }}
                    />
                  </div>
                </div>
                <div>
                  <FieldLabel>Title</FieldLabel>
                  <TextInput
                    value={stage.title}
                    onChange={(e) => {
                      const next = [...content.journey];
                      next[idx] = { ...stage, title: e.target.value };
                      onChange({ ...content, journey: next });
                    }}
                  />
                </div>
                <div>
                  <FieldLabel>Story</FieldLabel>
                  <TextArea
                    rows={3}
                    value={stage.description}
                    onChange={(e) => {
                      const next = [...content.journey];
                      next[idx] = { ...stage, description: e.target.value };
                      onChange({ ...content, journey: next });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ================= 05 WHAT'S NEXT ================= */}
        {activeTab === 'next' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <FieldLabel>Teaser Text</FieldLabel>
                <TextInput
                  value={content.whatsNext.teaserPrefix}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      whatsNext: { ...content.whatsNext, teaserPrefix: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <FieldLabel>Teaser Badge</FieldLabel>
                <TextInput
                  value={content.whatsNext.teaserEllipsis}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      whatsNext: { ...content.whatsNext, teaserEllipsis: e.target.value },
                    })
                  }
                />
              </div>
            </div>
            <div>
              <FieldLabel>Headline Start</FieldLabel>
              <TextInput
                value={content.whatsNext.leadPrefix}
                onChange={(e) =>
                  onChange({
                    ...content,
                    whatsNext: { ...content.whatsNext, leadPrefix: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <FieldLabel>Highlighted Phrase</FieldLabel>
              <TextInput
                value={content.whatsNext.highlight}
                onChange={(e) =>
                  onChange({
                    ...content,
                    whatsNext: { ...content.whatsNext, highlight: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <FieldLabel>Strikethrough Phrase</FieldLabel>
              <TextInput
                value={content.whatsNext.strikethrough}
                onChange={(e) =>
                  onChange({
                    ...content,
                    whatsNext: { ...content.whatsNext, strikethrough: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <FieldLabel>Subline</FieldLabel>
              <TextInput
                value={content.whatsNext.intro}
                onChange={(e) =>
                  onChange({
                    ...content,
                    whatsNext: { ...content.whatsNext, intro: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <FieldLabel>Expanded Section Title</FieldLabel>
              <TextInput
                value={content.whatsNext.moreTitle}
                onChange={(e) =>
                  onChange({
                    ...content,
                    whatsNext: { ...content.whatsNext, moreTitle: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <FieldLabel>Expanded Body</FieldLabel>
              <TextArea
                rows={4}
                value={content.whatsNext.moreBody}
                onChange={(e) =>
                  onChange({
                    ...content,
                    whatsNext: { ...content.whatsNext, moreBody: e.target.value },
                  })
                }
              />
            </div>
          </div>
        )}

        {/* ================= 06 CONTACT ================= */}
        {activeTab === 'contact' && (
          <div className="space-y-3">
            <div>
              <FieldLabel>Collapsed Tile CTA</FieldLabel>
              <TextInput
                value={content.contact.teaserCta}
                onChange={(e) =>
                  onChange({
                    ...content,
                    contact: { ...content.contact, teaserCta: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <FieldLabel>Big Headline (1 line per row)</FieldLabel>
              <TextArea
                rows={2}
                value={content.contact.headlineLines.join('\n')}
                onChange={(e) =>
                  onChange({
                    ...content,
                    contact: {
                      ...content.contact,
                      headlineLines: parseLinesInput(e.target.value, ["Let's talk."]),
                    },
                  })
                }
              />
            </div>
            <div>
              <FieldLabel>Availability Status</FieldLabel>
              <TextInput
                value={content.contact.availability}
                onChange={(e) =>
                  onChange({
                    ...content,
                    contact: { ...content.contact, availability: e.target.value },
                  })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <FieldLabel>Email Button Label</FieldLabel>
                <TextInput
                  value={content.contact.emailButtonLabel}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      contact: { ...content.contact, emailButtonLabel: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <FieldLabel>Your Email Address</FieldLabel>
                <TextInput
                  type="email"
                  aria-label="Your Email Address"
                  value={content.contact.email}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      contact: { ...content.contact, email: e.target.value },
                    })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <FieldLabel>Social Button Label</FieldLabel>
                <TextInput
                  value={content.contact.instagramButtonLabel}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      contact: {
                        ...content.contact,
                        instagramButtonLabel: e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div>
                <FieldLabel>Social URL</FieldLabel>
                <TextInput
                  value={content.contact.instagramUrl}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      contact: { ...content.contact, instagramUrl: e.target.value },
                    })
                  }
                />
              </div>
            </div>
            <div>
              <FieldLabel>Footer / Legal Link Label</FieldLabel>
              <TextInput
                value={content.contact.legalButtonLabel}
                onChange={(e) =>
                  onChange({
                    ...content,
                    contact: { ...content.contact, legalButtonLabel: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <FieldLabel>Legal Modal Title</FieldLabel>
              <TextInput
                value={content.contact.legalTitle}
                onChange={(e) =>
                  onChange({
                    ...content,
                    contact: { ...content.contact, legalTitle: e.target.value },
                  })
                }
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer Backup / Import / Reset Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#0A0A0A] bg-[#E3E3E3] p-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-9 items-center gap-1.5 border-2 border-[#0A0A0A] bg-white px-3 text-[11px] font-black uppercase hover:bg-[#0A0A0A] hover:text-white"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-9 items-center gap-1.5 border-2 border-[#0A0A0A] bg-white px-3 text-[11px] font-black uppercase hover:bg-[#0A0A0A] hover:text-white"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex h-9 items-center gap-1.5 border-2 border-[#0A0A0A] bg-[#FF4B12] px-3 text-[11px] font-black uppercase text-[#0A0A0A] hover:bg-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        ) : (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onReset();
                setConfirmReset(false);
                showStatus('Restored default content');
              }}
              className="h-9 border-2 border-[#0A0A0A] bg-[#0A0A0A] px-2.5 text-[10px] font-black uppercase text-white"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="h-9 border-2 border-[#0A0A0A] bg-white px-2.5 text-[10px] font-black uppercase text-[#0A0A0A]"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
