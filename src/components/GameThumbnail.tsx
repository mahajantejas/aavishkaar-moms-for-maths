import { useState } from 'react';
import { Calculator, Play, Shapes, VideoOff } from 'lucide-react';
import { translateGrade, translateTopic, UI_TEXT, type Lang } from '../i18n';
import { extractYouTubeId, type Game } from '../types';

interface GameThumbnailProps {
  game: Game;
  lang?: Lang;
  aspectClass?: string;
}

export function GameThumbnail({
  game,
  lang = 'en',
  aspectClass = 'aspect-video',
}: GameThumbnailProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const t = UI_TEXT[lang];

  const ytId = extractYouTubeId(game.youtubeUrl);
  const resolvedThumb =
    game.thumbnailUrl && !imgFailed
      ? game.thumbnailUrl
      : ytId && !imgFailed
        ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
        : '';

  const isShapes = game.topic.toLowerCase().includes('shape');
  const hasVideo = Boolean(game.youtubeUrl || game.instagramUrl);
  const topicLabel = translateTopic(game.topic || 'Mathematics', lang);
  const gradeLabel = game.grade ? translateGrade(game.grade, lang) : '';

  if (resolvedThumb) {
    return (
      <div className={`relative w-full ${aspectClass} overflow-hidden bg-slate-100`}>
        <img
          src={resolvedThumb}
          alt={game.name || game.learningOutcome}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
        />
        {hasVideo && (
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/55 via-transparent to-transparent flex items-end justify-between p-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white">
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              {game.youtubeUrl ? t.youtubeVideo : t.instagramVideo}
            </span>
            {gradeLabel && (
              <span className="text-xs font-medium text-white/90 tabular-nums">{gradeLabel}</span>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${aspectClass} overflow-hidden flex flex-col justify-between p-4 ${
        isShapes
          ? 'bg-gradient-to-br from-amber-50 via-orange-50/70 to-slate-100 text-amber-900'
          : 'bg-gradient-to-br from-blue-50 via-indigo-50/70 to-slate-100 text-blue-950'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold tracking-tight opacity-80">
          {gradeLabel ? `${gradeLabel} · ${topicLabel}` : topicLabel}
        </span>
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
            isShapes ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
          }`}
        >
          {isShapes ? (
            <Shapes className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Calculator className="w-4 h-4" aria-hidden="true" />
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-2">
        {hasVideo ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            {game.instagramUrl ? t.instagramVideo : t.youtubeVideo}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <VideoOff className="w-3.5 h-3.5" aria-hidden="true" />
            {t.videoPending}
          </span>
        )}
      </div>
    </div>
  );
}
