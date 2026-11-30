import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Calculator, Languages, Shapes } from 'lucide-react';
import { BrandMark } from './components/BrandMark';
import { GameDetailsView } from './components/GameDetailsView';
import { LibraryHome } from './components/LibraryHome';
import {
  cleanSearchQuery,
  initAnalytics,
  setAnalyticsLang,
  trackFilter,
  trackGameOpened,
  trackSearch,
} from './analytics';
import { UI_TEXT, type Lang } from './i18n';
import { buildFilterOptions, filterGames, loadGames, recentGames } from './library';
import type { BrandLogos, Game } from './types';

type ActiveView = 'library' | 'details';

// Logos are optional static files; BrandMark falls back to text when blank.
const LOGOS: BrandLogos = {
  momsForMathLogo: (import.meta.env.VITE_MOMS_FOR_MATH_LOGO as string | undefined) || '',
  aavishkaarLogo: (import.meta.env.VITE_AAVISHKAAR_LOGO as string | undefined) || '',
};

export default function App() {
  const [lang, setLang] = useState<Lang>('en');
  const logos = LOGOS;

  const [view, setView] = useState<ActiveView>('library');
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  const [allGames, setAllGames] = useState<Game[]>([]);
  const [loadingGames, setLoadingGames] = useState(true);
  const [gamesError, setGamesError] = useState('');

  // Search & filter state
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [selectedOutcome, setSelectedOutcome] = useState('');

  const t = UI_TEXT[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    initAnalytics(lang);
    setAnalyticsLang(lang);
  }, [lang]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 200);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    loadGames()
      .then(({ games }) => {
        if (!cancelled) setAllGames(games);
      })
      .catch((err) => {
        if (!cancelled) {
          setGamesError(err instanceof Error ? err.message : 'Unable to load games.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingGames(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // library_searched: once the search box has settled for 800 ms, with the
  // number of results the person actually sees (current filters applied).
  const lastTrackedSearch = useRef('');
  useEffect(() => {
    if (loadingGames) return;
    const raw = search.trim();
    if (!raw) {
      lastTrackedSearch.current = '';
      return;
    }
    const timer = setTimeout(() => {
      const cleaned = cleanSearchQuery(raw);
      if (!cleaned || cleaned === lastTrackedSearch.current) return;
      lastTrackedSearch.current = cleaned;
      const resultsCount = filterGames(allGames, {
        search: raw,
        grade: selectedGrade,
        topic: selectedTopic,
        learningOutcome: selectedOutcome,
      }).length;
      trackSearch(raw, resultsCount);
    }, 800);
    return () => clearTimeout(timer);
    // Filters are read at fire time; only typing restarts the timer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, allGames, loadingGames]);

  function handleGradeChange(grade: string) {
    setSelectedGrade(grade);
    trackFilter({ grade, domain: selectedTopic, outcome: selectedOutcome });
  }

  function handleTopicChange(topic: string) {
    setSelectedTopic(topic);
    trackFilter({ grade: selectedGrade, domain: topic, outcome: selectedOutcome });
  }

  function handleOutcomeChange(outcome: string) {
    setSelectedOutcome(outcome);
    trackFilter({ grade: selectedGrade, domain: selectedTopic, outcome });
  }

  const filters = useMemo(() => buildFilterOptions(allGames), [allGames]);
  const recent = useMemo(() => recentGames(allGames, 3), [allGames]);
  const games = useMemo(
    () =>
      filterGames(allGames, {
        search: debouncedSearch,
        grade: selectedGrade,
        topic: selectedTopic,
        learningOutcome: selectedOutcome,
      }),
    [allGames, debouncedSearch, selectedGrade, selectedTopic, selectedOutcome]
  );

  function handleClearFilters() {
    setSearch('');
    setDebouncedSearch('');
    setSelectedGrade('');
    setSelectedTopic('');
    setSelectedOutcome('');
  }

  function handleOpenTopicFromNav(topic: string) {
    setSelectedTopic(topic);
    trackFilter({ grade: selectedGrade, domain: topic, outcome: selectedOutcome });
    setSelectedGame(null);
    setView('library');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSelectGame(game: Game) {
    trackGameOpened(game);
    setSelectedGame(game);
    setView('details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-16 md:pb-0">
      {/* Top Bar (3-Zone Desktop Contract + Compact Mobile App Bar) */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Title */}
          <BrandMark
            logos={logos}
            lang={lang}
            variant="header"
            onClick={() => {
              setSelectedTopic('');
              setSelectedGame(null);
              setView('library');
            }}
          />

          {/* Zone 2: Desktop Nav Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={() => {
                setSelectedTopic('');
                setSelectedGame(null);
                setView('library');
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 ${
                view === 'library' && !selectedTopic
                  ? 'text-slate-900 font-semibold border-b-2 border-blue-600'
                  : ''
              }`}
            >
              {t.navLibrary}
            </button>
            <button
              type="button"
              onClick={() => handleOpenTopicFromNav('Numeracy')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 ${
                view === 'library' && selectedTopic === 'Numeracy'
                  ? 'text-slate-900 font-semibold border-b-2 border-blue-600'
                  : ''
              }`}
            >
              {t.navNumeracy}
            </button>
            <button
              type="button"
              onClick={() => handleOpenTopicFromNav('Shapes')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 ${
                view === 'library' && selectedTopic === 'Shapes'
                  ? 'text-slate-900 font-semibold border-b-2 border-blue-600'
                  : ''
              }`}
            >
              {t.navShapes}
            </button>
          </nav>

          {/* Zone 3: Language Toggle & Primary Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
              aria-label={lang === 'en' ? 'Switch language to Hindi' : 'Switch language to English'}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 border border-slate-300 bg-white hover:bg-slate-50 rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <Languages className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
              <span>{lang === 'en' ? 'हिन्दी' : 'English'}</span>
            </button>

          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {view === 'library' && (
          <LibraryHome
            logos={logos}
            lang={lang}
            games={games}
            allGames={allGames}
            recentGames={recent}
            filters={filters}
            loading={loadingGames}
            error={gamesError}
            search={search}
            selectedGrade={selectedGrade}
            selectedTopic={selectedTopic}
            selectedOutcome={selectedOutcome}
            onSearchChange={setSearch}
            onGradeChange={handleGradeChange}
            onTopicChange={handleTopicChange}
            onOutcomeChange={handleOutcomeChange}
            onClearFilters={handleClearFilters}
            onSelectGame={handleSelectGame}
          />
        )}

        {view === 'details' && selectedGame && (
          <GameDetailsView
            game={selectedGame}
            lang={lang}
            onBack={() => setView('library')}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 lg:px-8 py-5 mt-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <BrandMark logos={logos} lang={lang} variant="footer" />
          <p className="text-xs text-slate-500">{t.footerNote}</p>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-3 items-center"
      >
        <button
          type="button"
          onClick={() => {
            setSelectedTopic('');
            setSelectedGame(null);
            setView('library');
          }}
          className={`flex flex-col items-center justify-center h-full text-[11px] font-medium ${
            view === 'library' && !selectedTopic ? 'text-blue-600' : 'text-slate-600'
          }`}
        >
          <BookOpen className="w-5 h-5" />
          <span className="mt-0.5">{t.navLibrary}</span>
        </button>

        <button
          type="button"
          onClick={() => handleOpenTopicFromNav('Numeracy')}
          className={`flex flex-col items-center justify-center h-full text-[11px] font-medium ${
            view === 'library' && selectedTopic === 'Numeracy' ? 'text-blue-600' : 'text-slate-600'
          }`}
        >
          <Calculator className="w-5 h-5" />
          <span className="mt-0.5">{t.navNumeracy}</span>
        </button>

        <button
          type="button"
          onClick={() => handleOpenTopicFromNav('Shapes')}
          className={`flex flex-col items-center justify-center h-full text-[11px] font-medium ${
            view === 'library' && selectedTopic === 'Shapes' ? 'text-blue-600' : 'text-slate-600'
          }`}
        >
          <Shapes className="w-5 h-5" />
          <span className="mt-0.5">{t.navShapes}</span>
        </button>

      </nav>

    </div>
  );
}
