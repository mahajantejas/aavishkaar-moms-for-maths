import { useState } from 'react';
import { Calculator, Play, Shapes, VideoOff } from 'lucide-react';
import { formatGrades, translateTopic, UI_TEXT, type Lang } from '../i18n';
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
  const gradeLabel = game.grades.length > 0 ? formatGrades(game.grades, lang) : '';

  if (resolvedThumb) {
    return (
      <div className={`relative w-full ${aspectClass} overflow-hidden bg-periwinkle-tint`}>
        <img
          src={resolvedThumb}
          alt={game.name || game.learningOutcome}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
        />
        {hasVideo && (
          <div className="absolute inset-0 bg-gradient-to-t from-onyx/70 via-transparent to-transparent flex items-end justify-between p-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
              <span className="w-6 h-6 rounded-full bg-brand flex items-center justify-center shadow">
                <Play className="w-3 h-3 fill-current ml-px" aria-hidden="true" />
              </span>
              {game.youtubeUrl ? t.youtubeVideo : t.instagramVideo}
            </span>
            {gradeLabel && (
              <span className="px-2 py-0.5 rounded-full bg-xanthous text-onyx text-xs font-bold tabular-nums">{gradeLabel}</span>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative isolate w-full ${aspectClass} overflow-hidden flex flex-col justify-between p-4 text-onyx ${
        isShapes ? 'bg-periwinkle-tint' : 'bg-xanthous-tint'
      }`}
    >
      <img
        src={isShapes ? '/brand/blob-periwinkle.webp' : '/brand/blob-yellow.webp'}
        alt=""
        aria-hidden="true"
        className="doodle absolute -right-10 -bottom-12 w-3/4 opacity-70 -z-10"
      />
      <img
        src={isShapes ? '/brand/doodle-blocks.png' : '/brand/doodle-grid.png'}
        alt=""
        aria-hidden="true"
        className="doodle absolute right-5 bottom-5 w-1/4 max-w-[96px] opacity-90 -z-10"
      />
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold tracking-tight opacity-80">
          {gradeLabel ? `${gradeLabel} · ${topicLabel}` : topicLabel}
        </span>
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
            isShapes ? 'bg-white text-onyx' : 'bg-white text-brand'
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
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-onyx">
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            {game.instagramUrl ? t.instagramVideo : t.youtubeVideo}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-onyx-soft">
            <VideoOff className="w-3.5 h-3.5" aria-hidden="true" />
            {t.videoPending}
          </span>
        )}
      </div>
    </div>
  );
}
