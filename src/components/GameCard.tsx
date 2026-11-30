import { ArrowUpRight } from 'lucide-react';
import {
  getLocalizedGameText,
  translateGrade,
  translateTopic,
  UI_TEXT,
  type Lang,
} from '../i18n';
import type { Game } from '../types';
import { GameThumbnail } from './GameThumbnail';

interface GameCardProps {
  game: Game;
  lang: Lang;
  onSelect: (game: Game) => void;
}

export function GameCard({ game, lang, onSelect }: GameCardProps) {
  const t = UI_TEXT[lang];
  const { title, outcome } = getLocalizedGameText(game.id, game.name, game.learningOutcome, lang, {
    name: game.nameHi,
    outcome: game.learningOutcomeHi,
  });
  const gradeLabel = translateGrade(game.grade, lang);
  const topicLabel = translateTopic(game.topic || 'Mathematics', lang);
  const platformLabel = game.youtubeUrl
    ? game.instagramUrl
      ? `${t.youtubeVideo} & ${t.instagramVideo}`
      : t.youtubeVideo
    : game.instagramUrl
      ? t.instagramVideo
      : t.videoPending;

  return (
    <article className="group bg-white border border-onyx/10 rounded-3xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1 hover:border-coral hover:shadow-[0_16px_32px_-18px_rgba(192,0,0,0.35)]">
      <button
        type="button"
        onClick={() => onSelect(game)}
        className="text-left flex-1 flex flex-col focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand"
      >
        <GameThumbnail game={game} lang={lang} aspectClass="aspect-video" />

        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
          <div className="space-y-2">
            {/* Crisp unboxed metadata row: Grade · Topic · Platform */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-onyx-soft">
              <span className="px-2.5 py-0.5 rounded-full bg-xanthous-tint text-onyx font-semibold tabular-nums">{gradeLabel}</span>
              <span className={`px-2.5 py-0.5 rounded-full font-semibold ${game.topic.toLowerCase().includes('shape') ? 'bg-periwinkle-tint text-onyx' : 'bg-coral-tint text-brand-dark'}`}>{topicLabel}</span>
              <span className="ml-0.5">{platformLabel}</span>
            </div>

            <h3 className="font-display text-base sm:text-lg font-bold text-onyx leading-snug line-clamp-1 group-hover:text-brand transition-colors">
              {title}
            </h3>

            <p className="text-sm text-onyx-soft leading-relaxed line-clamp-2">{outcome}</p>
          </div>

          <div className="pt-3 border-t border-dashed border-onyx/15 flex items-center justify-between font-hand text-base font-bold text-brand">
            <span>{t.viewDetails}</span>
            <ArrowUpRight className="w-5 h-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>
      </button>
    </article>
  );
}
