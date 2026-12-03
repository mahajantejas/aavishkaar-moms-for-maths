import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ExternalLink,
  FileText,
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
  formatGrades,
  translateTopic,
  UI_TEXT,
  type Lang,
} from '../i18n';
import { extractYouTubeId, instagramEmbedUrl, type Game } from '../types';
import { trackResourceOpened, trackVideoOpened } from '../analytics';
import { GameThumbnail } from './GameThumbnail';

interface GameDetailsViewProps {
  game: Game;
  lang: Lang;
  isAdmin?: boolean;
  onBack: () => void;
  onEdit?: (game: Game) => void;
}

interface ResourceLinksProps {
  links: string[];
  label: string;
  numbered: (label: string, n: number) => string;
  onOpen: (index: number, url: string) => void;
}

/** Buttons for the links in a "… link" column of the Library tab. */
function ResourceLinks({ links, label, numbered, onOpen }: ResourceLinksProps) {
  if (links.length === 0) return null;
  return (
    <div className="flex flex-col gap-2 pt-2">
      {links.map((url, i) => (
        <a
          key={url}
          href={url}
          onClick={() => onOpen(i, url)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2.5 self-start min-h-[44px] px-4 py-2 rounded-full border-2 border-xanthous bg-xanthous-tint hover:bg-xanthous text-sm font-semibold text-onyx transition-colors"
        >
          <FileText className="w-4 h-4" aria-hidden="true" />
          <span>{links.length > 1 ? numbered(label, i + 1) : label}</span>
          <ExternalLink className="w-4 h-4 opacity-70" aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}

export function GameDetailsView({ game, lang, isAdmin = false, onBack, onEdit }: GameDetailsViewProps) {
  const [playInline, setPlayInline] = useState(false);
  const t = UI_TEXT[lang];
  const { title, outcome } = getLocalizedGameText(game.id, game.name, game.learningOutcome, lang, {
    name: game.nameHi,
    outcome: game.learningOutcomeHi,
  });
  const ytId = extractYouTubeId(game.youtubeUrl);
  // YouTube wins when a game has both; Instagram plays inline only when there's no YouTube video.
  const igEmbed = ytId ? null : instagramEmbedUrl(game.instagramUrl);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] px-3 -ml-3 rounded-xl font-hand text-base font-bold text-onyx hover:text-brand hover:bg-brand-tint transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.backToLibrary}</span>
        </button>

        {isAdmin && onEdit && (
          <button
            type="button"
            onClick={() => onEdit(game)}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full border-2 border-onyx/15 bg-white hover:bg-xanthous-tint text-sm font-semibold text-onyx transition-colors whitespace-nowrap"
          >
            <Pencil className="w-4 h-4" />
            <span>{t.editGame}</span>
          </button>
        )}
      </div>

      <article className="relative bg-white border border-onyx/10 rounded-3xl overflow-hidden shadow-[0_12px_40px_-24px_rgba(60,60,61,0.35)]">
        {/* Video / Thumbnail Header */}
        <div className="bg-onyx relative">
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
          ) : playInline && igEmbed ? (
            // Instagram's player is portrait (video + its own header/caption bar).
            <div className="flex justify-center bg-onyx">
              <iframe
                src={igEmbed}
                title={title}
                className="w-full max-w-[400px] h-[min(720px,85vh)] border-0 bg-white"
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                allowFullScreen
                scrolling="no"
              />
            </div>
          ) : (
            <div className="relative group">
              <GameThumbnail game={game} lang={lang} aspectClass="aspect-video max-h-[420px]" />
              {igEmbed && (
                <button
                  type="button"
                  onClick={() => {
                    trackVideoOpened(game.id, 'instagram', 'inline');
                    setPlayInline(true);
                  }}
                  className="absolute inset-0 flex items-center justify-center bg-onyx/20 hover:bg-onyx/35 transition-colors"
                  aria-label={t.watchOnInstagram}
                >
                  <span className="w-18 h-18 rounded-full bg-brand text-white shadow-lg ring-4 ring-white/80 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Instagram className="w-7 h-7" aria-hidden="true" />
                  </span>
                </button>
              )}
              {!ytId && !igEmbed && game.instagramUrl && (
                // Link Instagram can't embed (e.g. a profile): open it in a new tab instead.
                <a
                  href={game.instagramUrl}
                  onClick={() => trackVideoOpened(game.id, 'instagram', 'external')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute inset-0 flex items-center justify-center bg-onyx/20 hover:bg-onyx/35 transition-colors"
                  aria-label={t.watchOnInstagram}
                >
                  <span className="w-18 h-18 rounded-full bg-brand text-white shadow-lg ring-4 ring-white/80 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Instagram className="w-7 h-7" aria-hidden="true" />
                  </span>
                </a>
              )}
              {ytId && (
                <button
                  type="button"
                  onClick={() => {
                    trackVideoOpened(game.id, 'youtube', 'inline');
                    setPlayInline(true);
                  }}
                  className="absolute inset-0 flex items-center justify-center bg-onyx/20 hover:bg-onyx/35 transition-colors group"
                  aria-label="Play YouTube video preview"
                >
                  <span className="w-18 h-18 rounded-full bg-brand text-white shadow-lg ring-4 ring-white/80 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Play className="w-7 h-7 fill-current ml-0.5" />
                  </span>
                </button>
              )}
            </div>
          )}
        </div>

        <div className="relative p-5 sm:p-8 space-y-6">
          <img src="/brand/doodle-burst.png" alt="" aria-hidden="true" className="doodle absolute top-6 right-6 w-8 sm:w-10" />
          {/* Title & Metadata */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-sm text-onyx-soft">
              <span className="px-3 py-1 rounded-full bg-xanthous-tint font-semibold text-onyx tabular-nums">
                {formatGrades(game.grades, lang)}
              </span>
              <span className="px-3 py-1 rounded-full bg-coral-tint font-semibold text-brand-dark">
                {translateTopic(game.topic || 'Mathematics', lang)}
              </span>
              {game.sourcePage && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-hand text-base text-onyx-soft tabular-nums">
                    {t.compendiumPage(game.sourcePage)}
                  </span>
                </>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-onyx leading-tight text-balance pr-10">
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
                  className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 py-2.5 rounded-full bg-brand hover:bg-brand-dark text-white text-sm font-semibold transition-colors"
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
                  className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 py-2.5 rounded-full bg-onyx hover:bg-black text-white text-sm font-semibold transition-colors"
                >
                  <Instagram className="w-5 h-5" aria-hidden="true" />
                  <span>{t.watchOnInstagram}</span>
                  <ExternalLink className="w-4 h-4 opacity-80" aria-hidden="true" />
                </a>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-onyx/20 bg-periwinkle-tint px-4 py-3 font-hand text-base text-onyx">
              {t.noVideoMessage}
            </div>
          )}

          {/* Learning Outcome */}
          <section className="pt-5 border-t border-dashed border-onyx/15 space-y-2">
            <h2 className="flex items-center gap-2 font-hand text-lg font-bold text-onyx">
              <BookOpen className="w-4 h-4 text-brand" aria-hidden="true" />
              <span>{t.learningOutcome}</span>
            </h2>
            <p className="text-base text-onyx leading-relaxed">{outcome}</p>
          </section>

          {/* Instructions & Materials */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-dashed border-onyx/15">
            <section className="space-y-2">
              <h2 className="flex items-center gap-2 font-hand text-lg font-bold text-onyx">
                <ListChecks className="w-4 h-4 text-brand" aria-hidden="true" />
                <span>{t.gameInstructions}</span>
              </h2>
              {game.instructions ? (
                <p className="text-sm text-onyx leading-relaxed whitespace-pre-line">
                  {game.instructions}
                </p>
              ) : (
                <p className="text-sm text-onyx-soft italic">{t.instructionsPending}</p>
              )}
              <ResourceLinks
                links={game.howToPlayLinks}
                label={t.openHowToPlayLink}
                numbered={t.linkNumber}
                onOpen={(i, url) => trackResourceOpened(game.id, 'how_to_play', i, url)}
              />
            </section>

            <section className="space-y-2">
              <h2 className="flex items-center gap-2 font-hand text-lg font-bold text-onyx">
                <Package className="w-4 h-4 text-xanthous" aria-hidden="true" />
                <span>{t.materialsRequired}</span>
              </h2>
              {game.materials ? (
                <p className="text-sm text-onyx leading-relaxed whitespace-pre-line">
                  {game.materials}
                </p>
              ) : (
                <p className="text-sm text-onyx-soft italic">{t.materialsPending}</p>
              )}
              <ResourceLinks
                links={game.materialsLinks}
                label={t.openMaterialsLink}
                numbered={t.linkNumber}
                onOpen={(i, url) => trackResourceOpened(game.id, 'materials', i, url)}
              />
            </section>
          </div>

          {game.additionalNotes && (
            <section className="pt-5 border-t border-dashed border-onyx/15 space-y-2">
              <h2 className="flex items-center gap-2 font-hand text-lg font-bold text-onyx">
                <StickyNote className="w-4 h-4 text-coral" aria-hidden="true" />
                <span>{t.additionalNotes}</span>
              </h2>
              <p className="text-sm text-onyx leading-relaxed whitespace-pre-line">
                {game.additionalNotes}
              </p>
            </section>
          )}
        </div>
      </article>
    </div>
  );
}
