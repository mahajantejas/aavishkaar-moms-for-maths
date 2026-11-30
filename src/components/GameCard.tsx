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
    <article className="group bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:border-slate-300 hover:shadow-md">
      <button
        type="button"
        onClick={() => onSelect(game)}
        className="text-left flex-1 flex flex-col focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600"
      >
        <GameThumbnail game={game} lang={lang} aspectClass="aspect-video" />

        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
          <div className="space-y-2">
            {/* Crisp unboxed metadata row: Grade · Topic · Platform */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <span className="font-semibold text-slate-700 tabular-nums">{gradeLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-blue-700">{topicLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{platformLabel}</span>
            </div>

            <h3 className="font-display text-base font-semibold text-slate-900 leading-snug line-clamp-1 group-hover:text-blue-700 transition-colors">
              {title}
            </h3>

            <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">{outcome}</p>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-700 group-hover:text-blue-700">
            <span>{t.viewDetails}</span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>
      </button>
    </article>
  );
}
