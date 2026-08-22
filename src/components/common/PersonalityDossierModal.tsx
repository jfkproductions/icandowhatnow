import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, ExternalLink, Save, X } from 'lucide-react';
import { PersonalityDossier } from '../../services/personalityDossier';

interface PersonalityDossierModalProps {
  dossier: PersonalityDossier | null;
  careersAiStatus?: 'live' | 'offline' | 'loading';
  careersAiError?: string | null;
  onClose: () => void;
  onSave: () => void;
  onDownload: () => void;
}

const pageBackground = '/classified.png';

export const PersonalityDossierModal: React.FC<PersonalityDossierModalProps> = ({
  dossier,
  careersAiStatus,
  careersAiError,
  onClose,
  onSave,
  onDownload
}) => {
  const [pageIndex, setPageIndex] = useState(0);

  const page = dossier?.pages[pageIndex];
  const safePageIndex = useMemo(() => {
    if (!dossier) return 0;
    return Math.min(pageIndex, dossier.pages.length - 1);
  }, [dossier, pageIndex]);

  if (!dossier || !page) return null;

  const goToPage = (nextIndex: number) => {
    setPageIndex(Math.max(0, Math.min(nextIndex, dossier.pages.length - 1)));
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md p-3 sm:p-6 flex items-center justify-center">
      <div className="relative w-full max-w-6xl max-h-[94vh] rounded-2xl border border-amber-500/30 bg-[#101827] shadow-2xl overflow-hidden flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/70 px-4 py-3">
          <div>
            <div className="text-[10px] font-mono font-black uppercase tracking-[0.2em] text-red-400">Classified Personality File</div>
            <h2 className="font-mono text-lg sm:text-2xl font-black uppercase text-white">
              {dossier.personalityType} / {dossier.personalityRole}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={dossier.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[10px] font-mono font-black uppercase text-amber-300 hover:bg-amber-500/20"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">16Personalities</span>
            </a>
            <button
              type="button"
              onClick={onSave}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-[10px] font-mono font-black uppercase text-emerald-300 hover:bg-emerald-500/20"
            >
              <Save className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Save</span>
            </button>
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-2 text-[10px] font-mono font-black uppercase text-indigo-200 hover:bg-indigo-500/20"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Download</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dossier"
              className="rounded-xl border border-slate-600 bg-slate-800 p-2 text-slate-200 hover:bg-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-auto p-3 sm:p-5">
          <div
            className="relative mx-auto min-h-[680px] w-full max-w-[760px] overflow-hidden rounded-sm border border-stone-500/40 bg-stone-100 bg-cover bg-center p-5 text-stone-950 shadow-2xl sm:min-h-[860px] sm:p-8"
            style={{ backgroundImage: `url(${pageBackground})` }}
          >
            <div className="flex items-start justify-between gap-4 border-b-2 border-red-800/50 pb-3">
              <div className="flex min-w-0 items-center gap-3">
                {dossier.characterImagePath ? (
                  <img
                    src={dossier.characterImagePath}
                    alt={dossier.playerName}
                    className="h-14 w-14 flex-none rounded border-2 border-stone-900 object-cover grayscale sm:h-16 sm:w-16"
                  />
                ) : (
                  <div className="h-14 w-14 flex-none rounded border-2 border-stone-900 bg-stone-300 sm:h-16 sm:w-16" />
                )}
                <div className="min-w-0">
                  <div className="break-words font-mono text-base font-black uppercase leading-tight text-stone-950 sm:text-xl">
                    {dossier.playerName}
                  </div>
                  <div className="mt-1 font-mono text-[10px] font-black uppercase tracking-[0.24em] text-red-700">
                    Classified
                  </div>
                  <div className="mt-1 break-words font-mono text-[10px] font-bold uppercase text-stone-700 sm:text-xs">
                    {dossier.playerTitle} / {dossier.avatarLabel}
                  </div>
                </div>
              </div>
              <div className="text-right font-mono text-[10px] font-black uppercase text-stone-700">
                <div>Page {safePageIndex + 1} / {dossier.pages.length}</div>
                <div>{dossier.baseType}</div>
              </div>
            </div>

            <div className="mt-8 sm:mt-10">
              <div className="font-mono text-[10px] font-black uppercase tracking-[0.28em] text-red-700">{page.eyebrow}</div>
              <h3 className="mt-2 font-mono text-2xl font-black uppercase leading-tight text-stone-950 sm:text-4xl">
                {page.title}
              </h3>

              <div className="mt-6 space-y-4 font-serif text-base font-semibold leading-relaxed text-stone-900 sm:text-xl">
                {page.body.map((line, index) => (
                  <p key={`${page.id}-${index}`} className="rounded-sm bg-stone-100/55 p-2">
                    {line}
                  </p>
                ))}
              </div>

              {page.id === 'careers' && (
                <div className="mt-5 rounded border border-stone-800/40 bg-stone-200/60 p-3 font-mono text-[10px] font-bold uppercase text-stone-800">
                  {careersAiStatus === 'loading' && 'AI career picks are being requested...'}
                  {careersAiStatus === 'live' && 'Career picks generated with your configured AI provider.'}
                  {careersAiStatus === 'offline' && `Offline career picks loaded. ${careersAiError || 'AI was unavailable or out of credits.'}`}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-700/70 px-4 py-3">
          <button
            type="button"
            onClick={() => goToPage(pageIndex - 1)}
            disabled={pageIndex === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-mono font-black uppercase text-slate-200 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </button>

          <div className="flex max-w-full gap-1 overflow-x-auto">
            {dossier.pages.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => goToPage(index)}
                className={`h-8 min-w-8 rounded-lg border px-2 text-[10px] font-mono font-black ${
                  index === pageIndex
                    ? 'border-amber-400 bg-amber-400 text-slate-950'
                    : 'border-slate-700 bg-slate-900 text-slate-300'
                }`}
                aria-label={`Open page ${index + 1}: ${item.title}`}
              >
                {index + 1}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => goToPage(pageIndex + 1)}
            disabled={pageIndex === dossier.pages.length - 1}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-mono font-black uppercase text-slate-200 disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
