import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ExternalLink,
  Instagram,
  ListChecks,
  Package,
  Pencil,
  Play,
  StickyNote,
  Youtube,
} from 'lucide-react';
import {
  getLocalizedGameText,
  translateGrade,
  translateTopic,
  UI_TEXT,
  type Lang,
} from '../i18n';
import { extractYouTubeId, type Game } from '../types';
import { trackVideoOpened } from '../analytics';
import { GameThumbnail } from './GameThumbnail';

interface GameDetailsViewProps {
  game: Game;
  lang: Lang;
  isAdmin?: boolean;
  onBack: () => void;
  onEdit?: (game: Game) => void;
}

export function GameDetailsView({ game, lang, isAdmin = false, onBack, onEdit }: GameDetailsViewProps) {
  const [playInline, setPlayInline] = useState(false);
  const t = UI_TEXT[lang];
  const { title, outcome } = getLocalizedGameText(game.id, game.name, game.learningOutcome, lang, {
    name: game.nameHi,
    outcome: game.learningOutcomeHi,
  });
  const ytId = extractYouTubeId(game.youtubeUrl);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] px-3 -ml-3 rounded-xl text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.backToLibrary}</span>
        </button>

        {isAdmin && onEdit && (
          <button
            type="button"
            onClick={() => onEdit(game)}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-800 transition-colors whitespace-nowrap"
          >
            <Pencil className="w-4 h-4" />
            <span>{t.editGame}</span>
          </button>
        )}
      </div>

      <article className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {/* Video / Thumbnail Header */}
        <div className="bg-slate-950 relative">
          {playInline && ytId ? (
            <div className="aspect-video w-full">
              <iframe
                src={`https://www.youtube.com/embed/${ytId}?autoplay=1`}
                title={title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="relative">
              <GameThumbnail game={game} lang={lang} aspectClass="aspect-video max-h-[420px]" />
              {ytId && (
                <button
                  type="button"
                  onClick={() => {
                    trackVideoOpened(game.id, 'youtube', 'inline');
                    setPlayInline(true);
                  }}
                  className="absolute inset-0 flex items-center justify-center bg-slate-900/20 hover:bg-slate-900/35 transition-colors group"
                  aria-label="Play YouTube video preview"
                >
                  <span className="w-16 h-16 rounded-full bg-white/95 text-slate-900 shadow-lg flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Play className="w-7 h-7 fill-current ml-0.5" />
                  </span>
                </button>
              )}
            </div>
          )}
        </div>

        <div className="p-5 sm:p-8 space-y-6">
          {/* Title & Metadata */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-600">
              <span className="font-semibold text-slate-800 tabular-nums">
                {translateGrade(game.grade, lang)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-blue-700">
                {translateTopic(game.topic || 'Mathematics', lang)}
              </span>
              {game.sourcePage && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-500 tabular-nums">
                    {t.compendiumPage(game.sourcePage)}
                  </span>
                </>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-tight text-balance">
              {title}
            </h1>
          </div>

          {/* Primary Video Links (Display only available links) */}
          {game.youtubeUrl || game.instagramUrl ? (
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1">
              {game.youtubeUrl && (
                <a
                  href={game.youtubeUrl}
                  onClick={() => trackVideoOpened(game.id, 'youtube', 'external')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
                >
                  <Youtube className="w-5 h-5" aria-hidden="true" />
                  <span>{t.watchOnYouTube}</span>
                  <ExternalLink className="w-4 h-4 opacity-80" aria-hidden="true" />
                </a>
              )}

              {game.instagramUrl && (
                <a
                  href={game.instagramUrl}
                  onClick={() => trackVideoOpened(game.id, 'instagram', 'external')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors"
                >
                  <Instagram className="w-5 h-5" aria-hidden="true" />
                  <span>{t.watchOnInstagram}</span>
                  <ExternalLink className="w-4 h-4 opacity-80" aria-hidden="true" />
                </a>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              {t.noVideoMessage}
            </div>
          )}

          {/* Learning Outcome */}
          <section className="pt-5 border-t border-slate-200 space-y-2">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <BookOpen className="w-4 h-4 text-blue-600" aria-hidden="true" />
              <span>{t.learningOutcome}</span>
            </h2>
            <p className="text-base text-slate-700 leading-relaxed">{outcome}</p>
          </section>

          {/* Instructions & Materials */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-slate-200">
            <section className="space-y-2">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <ListChecks className="w-4 h-4 text-blue-600" aria-hidden="true" />
                <span>{t.gameInstructions}</span>
              </h2>
              {game.instructions ? (
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {game.instructions}
                </p>
              ) : (
                <p className="text-sm text-slate-500">{t.instructionsPending}</p>
              )}
            </section>

            <section className="space-y-2">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Package className="w-4 h-4 text-amber-600" aria-hidden="true" />
                <span>{t.materialsRequired}</span>
              </h2>
              {game.materials ? (
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {game.materials}
                </p>
              ) : (
                <p className="text-sm text-slate-500">{t.materialsPending}</p>
              )}
            </section>
          </div>

          {game.additionalNotes && (
            <section className="pt-5 border-t border-slate-200 space-y-2">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <StickyNote className="w-4 h-4 text-slate-500" aria-hidden="true" />
                <span>{t.additionalNotes}</span>
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {game.additionalNotes}
              </p>
            </section>
          )}
        </div>
      </article>
    </div>
  );
}
