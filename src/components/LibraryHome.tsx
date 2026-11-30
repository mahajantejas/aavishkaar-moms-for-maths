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
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 space-y-6">
        <div className="space-y-4">
          <BrandMark logos={logos} lang={lang} variant="hero" />
          <div className="space-y-2 max-w-3xl">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
              {t.heroTitle}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{t.heroSubtitle}</p>
          </div>
        </div>

        {/* Prominent Search Bar + Mobile Filter Trigger */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full min-h-[48px] pl-11 pr-10 py-3 text-sm sm:text-base bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label={t.clearSearch}
                className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="sm:hidden inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-800"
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
            <span className="block text-xs font-semibold text-slate-600">{t.browseByGrade}</span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onGradeChange('')}
                className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  selectedGrade === ''
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t.allGrades}
              </button>
              {filters.grades.map((grade) => (
                <button
                  key={grade}
                  type="button"
                  onClick={() => onGradeChange(selectedGrade === grade ? '' : grade)}
                  className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    selectedGrade === grade
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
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
                  className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selectedGrade === '__unassigned__'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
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
              <span className="block text-xs font-semibold text-slate-600">{t.browseByTopic}</span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onTopicChange('')}
                  className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selectedTopic === ''
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {t.allTopics}
                </button>
                {filters.topics.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => onTopicChange(selectedTopic === topic ? '' : topic)}
                    className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      selectedTopic === topic
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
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
                className="block text-xs font-semibold text-slate-600"
              >
                {t.browseByOutcome}
              </label>
              <select
                id="filter-outcome"
                value={selectedOutcome}
                onChange={(e) => onOutcomeChange(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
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
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <p className="text-xs text-slate-600 tabular-nums">
                {t.showingOf(games.length, filters.totalGames)}
              </p>
              <button
                type="button"
                onClick={onClearFilters}
                className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 rounded-lg transition-colors whitespace-nowrap"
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
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">{t.recentlyAdded}</h2>
            <p className="text-sm text-slate-600 mt-0.5">{t.recentlyAddedSub}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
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
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              {hasActiveFilters ? t.matchingGames : t.exploreAllGames}
            </h2>
            <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
              {t.activitiesAvailable(games.length)}
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden animate-pulse"
              >
                <div className="aspect-video bg-slate-200" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-2/5 bg-slate-200 rounded" />
                  <div className="h-5 w-4/5 bg-slate-200 rounded" />
                  <div className="h-4 w-full bg-slate-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : games.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
            <p className="font-display text-base font-semibold text-slate-900">{t.noGamesMatch}</p>
            <p className="text-sm text-slate-600 max-w-md mx-auto">{t.noGamesMatchSub}</p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
              >
                {t.resetFilters}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {games.map((game) => (
              <GameCard key={game.id} game={game} lang={lang} onSelect={onSelectGame} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
