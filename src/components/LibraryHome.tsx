import { useMemo, useState } from 'react';
import { ChevronDown, Filter, Search, X } from 'lucide-react';
import {
  getLocalizedGameText,
  translateGrade,
  translateTopic,
  UI_TEXT,
  type Lang,
} from '../i18n';
import type { BrandLogos, FilterOptions, Game } from '../types';
import { BrandMark } from './BrandMark';
import { GameCard } from './GameCard';

interface LibraryHomeProps {
  logos: BrandLogos;
  lang: Lang;
  games: Game[];
  allGames: Game[];
  recentGames: Game[];
  filters: FilterOptions;
  loading: boolean;
  error: string;
  search: string;
  selectedGrade: string;
  selectedTopic: string;
  selectedOutcome: string;
  onSearchChange: (val: string) => void;
  onGradeChange: (val: string) => void;
  onTopicChange: (val: string) => void;
  onOutcomeChange: (val: string) => void;
  onClearFilters: () => void;
  onSelectGame: (game: Game) => void;
}

export function LibraryHome({
  logos,
  lang,
  games,
  allGames,
  recentGames,
  filters,
  loading,
  error,
  search,
  selectedGrade,
  selectedTopic,
  selectedOutcome,
  onSearchChange,
  onGradeChange,
  onTopicChange,
  onOutcomeChange,
  onClearFilters,
  onSelectGame,
}: LibraryHomeProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const t = UI_TEXT[lang];

  const hasActiveFilters = Boolean(
    search.trim() || selectedGrade || selectedTopic || selectedOutcome
  );

  const outcomeOptions = useMemo(() => {
    const source = selectedTopic
      ? allGames.filter((g) => g.topic === selectedTopic)
      : allGames;
    const map = new Map<string, string>();
    for (const g of source) {
      if (g.learningOutcome && !map.has(g.learningOutcome)) {
        const localized = getLocalizedGameText(g.id, g.name, g.learningOutcome, lang, {
          name: g.nameHi,
          outcome: g.learningOutcomeHi,
        });
        map.set(g.learningOutcome, localized.outcome);
      }
    }
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [allGames, selectedTopic, lang]);

  const activeFilterCount =
    (selectedGrade ? 1 : 0) + (selectedTopic ? 1 : 0) + (selectedOutcome ? 1 : 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      {/* Hero Intro + Prominent Search */}
      <section className="relative isolate overflow-hidden bg-white rounded-3xl shadow-[0_1px_0_rgba(60,60,61,0.06),0_12px_40px_-20px_rgba(192,0,0,0.25)] p-5 sm:p-8 lg:p-10 space-y-6">
        {/* Watercolour washes + doodles from the Aavishkaar brand elements */}
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <img src="/brand/blob-yellow.webp" alt="" className="doodle absolute -top-24 -left-20 w-72 sm:w-96 opacity-60" />
          <img src="/brand/blob-periwinkle.webp" alt="" className="doodle absolute -bottom-28 -right-16 w-72 sm:w-[26rem] opacity-60" />
          <img src="/brand/blob-rose.webp" alt="" className="doodle absolute top-6 right-1/3 w-56 opacity-35 hidden lg:block" />
        </div>
        <img src="/brand/doodle-sun.png" alt="" aria-hidden="true" className="doodle doodle-float absolute top-5 right-5 sm:top-8 sm:right-10 w-14 sm:w-24 opacity-90" />
        <img src="/brand/doodle-grid.png" alt="" aria-hidden="true" className="doodle absolute top-28 right-10 w-24 rotate-6 opacity-90 hidden lg:block" />
        <img src="/brand/doodle-zigzag.png" alt="" aria-hidden="true" className="doodle absolute bottom-6 right-1/4 w-20 opacity-70 hidden lg:block" />

        <div className="space-y-5 pr-14 sm:pr-28 lg:pr-48">
          <BrandMark logos={logos} lang={lang} variant="hero" />
          <div className="space-y-3 max-w-3xl">
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-onyx tracking-tight leading-[1.1] text-balance">
              {t.heroTitle}
            </h1>
            <p className="text-sm sm:text-base text-onyx-soft leading-relaxed max-w-2xl">{t.heroSubtitle}</p>
          </div>
        </div>

        {/* Prominent Search Bar + Mobile Filter Trigger */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-5 h-5 text-brand absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full min-h-[52px] pl-12 pr-10 py-3 text-sm sm:text-base bg-white border-2 border-onyx/15 rounded-full shadow-sm placeholder:text-onyx-soft/70 focus:outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label={t.clearSearch}
                className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center text-onyx-soft hover:text-brand"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="sm:hidden inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-full border-2 border-onyx/15 bg-white text-sm font-semibold text-onyx"
          >
            <Filter className="w-4 h-4" />
            <span>
              {t.filters}
              {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${mobileFiltersOpen ? 'rotate-180' : ''}`}
            />
          </button>
        </div>

        {/* Browse by Grade, Mathematics Topic & Learning Outcome */}
        <div className={`${mobileFiltersOpen ? 'block' : 'hidden'} sm:block space-y-5 pt-2`}>
          {/* Browse by Grade (Quick Tap Buttons) */}
          <div className="space-y-2">
            <span className="block font-hand text-base font-bold text-onyx">{t.browseByGrade}</span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onGradeChange('')}
                className={`min-h-[40px] px-4 py-2 rounded-full border-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  selectedGrade === ''
                    ? 'bg-onyx text-white border-onyx'
                    : 'bg-white text-onyx border-onyx/15 hover:border-xanthous hover:bg-xanthous-tint'
                }`}
              >
                {t.allGrades}
              </button>
              {filters.grades.map((grade) => (
                <button
                  key={grade}
                  type="button"
                  onClick={() => onGradeChange(selectedGrade === grade ? '' : grade)}
                  className={`min-h-[40px] px-4 py-2 rounded-full border-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    selectedGrade === grade
                      ? 'bg-brand text-white border-brand shadow-sm'
                      : 'bg-white text-onyx border-onyx/15 hover:border-xanthous hover:bg-xanthous-tint'
                  }`}
                >
                  {translateGrade(grade, lang)}
                </button>
              ))}
              {filters.hasUnassignedGrade && (
                <button
                  type="button"
                  onClick={() =>
                    onGradeChange(selectedGrade === '__unassigned__' ? '' : '__unassigned__')
                  }
                  className={`min-h-[40px] px-4 py-2 rounded-full border-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selectedGrade === '__unassigned__'
                      ? 'bg-brand text-white border-brand shadow-sm'
                      : 'bg-white text-onyx border-onyx/15 hover:border-xanthous hover:bg-xanthous-tint'
                  }`}
                >
                  {t.gradeUnassigned}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            {/* Browse by Mathematics Topic */}
            <div className="space-y-2">
              <span className="block font-hand text-base font-bold text-onyx">{t.browseByTopic}</span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onTopicChange('')}
                  className={`min-h-[40px] px-4 py-2 rounded-full border-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selectedTopic === ''
                      ? 'bg-onyx text-white border-onyx'
                      : 'bg-white text-onyx border-onyx/15 hover:border-xanthous hover:bg-xanthous-tint'
                  }`}
                >
                  {t.allTopics}
                </button>
                {filters.topics.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => onTopicChange(selectedTopic === topic ? '' : topic)}
                    className={`min-h-[40px] px-4 py-2 rounded-full border-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      selectedTopic === topic
                        ? 'bg-brand text-white border-brand shadow-sm'
                        : 'bg-white text-onyx border-onyx/15 hover:border-xanthous hover:bg-xanthous-tint'
                    }`}
                  >
                    {translateTopic(topic, lang)}
                  </button>
                ))}
              </div>
            </div>

            {/* Browse by Learning Outcome */}
            <div className="space-y-2">
              <label
                htmlFor="filter-outcome"
                className="block font-hand text-base font-bold text-onyx"
              >
                {t.browseByOutcome}
              </label>
              <select
                id="filter-outcome"
                value={selectedOutcome}
                onChange={(e) => onOutcomeChange(e.target.value)}
                className="w-full min-h-[44px] px-4 py-2.5 text-sm bg-white border-2 border-onyx/15 rounded-full text-onyx focus:outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
              >
                <option value="">
                  {t.allOutcomes} ({outcomeOptions.length})
                </option>
                {outcomeOptions.map(([rawLo, displayLo]) => (
                  <option key={rawLo} value={rawLo}>
                    {displayLo.length > 90 ? `${displayLo.slice(0, 87)}...` : displayLo}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="flex items-center justify-between pt-2 border-t border-dashed border-onyx/15">
              <p className="text-xs text-onyx-soft tabular-nums">
                {t.showingOf(games.length, filters.totalGames)}
              </p>
              <button
                type="button"
                onClick={onClearFilters}
                className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand-tint rounded-full transition-colors whitespace-nowrap"
              >
                {t.clearAllFilters}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Recently Added Games */}
      {!hasActiveFilters && recentGames.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-end gap-3">
            <img src="/brand/doodle-hearts.png" alt="" aria-hidden="true" className="doodle w-9 sm:w-10 -mb-1" />
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-onyx">
                <span className="hand-underline">{t.recentlyAdded}</span>
              </h2>
              <p className="font-hand text-base text-onyx-soft mt-1">{t.recentlyAddedSub}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentGames.slice(0, 3).map((game) => (
              <GameCard
                key={`recent-${game.id}`}
                game={game}
                lang={lang}
                onSelect={onSelectGame}
              />
            ))}
          </div>
        </section>
      )}

      {/* Explore All Games */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-end gap-3">
            <img src="/brand/doodle-path.png" alt="" aria-hidden="true" className="doodle w-8 sm:w-9 -mb-1" />
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-onyx">
                <span className="hand-underline">
                  {hasActiveFilters ? t.matchingGames : t.exploreAllGames}
                </span>
              </h2>
              <p className="font-hand text-base text-onyx-soft mt-1 tabular-nums">
                {t.activitiesAvailable(games.length)}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-brand/30 bg-brand-tint p-4 text-sm text-brand-dark"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-onyx/10 rounded-3xl overflow-hidden animate-pulse"
              >
                <div className="aspect-video bg-periwinkle-tint" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-2/5 bg-onyx/10 rounded" />
                  <div className="h-5 w-4/5 bg-onyx/10 rounded" />
                  <div className="h-4 w-full bg-onyx/5 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : games.length === 0 ? (
          <div className="relative overflow-hidden bg-white border border-onyx/10 rounded-3xl p-8 sm:p-10 text-center space-y-3">
            <img src="/brand/doodle-cloud.png" alt="" aria-hidden="true" className="doodle mx-auto w-28 opacity-80" />
            <p className="font-display text-lg font-bold text-onyx">{t.noGamesMatch}</p>
            <p className="font-hand text-base text-onyx-soft max-w-md mx-auto">{t.noGamesMatchSub}</p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-full bg-brand hover:bg-brand-dark text-white text-sm font-semibold transition-colors"
              >
                {t.resetFilters}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {games.map((game) => (
              <GameCard key={game.id} game={game} lang={lang} onSelect={onSelectGame} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
