import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Calculator, Languages, Shapes } from 'lucide-react';
import { BrandMark } from './components/BrandMark';
import { GameDetailsView } from './components/GameDetailsView';
import { LibraryHome } from './components/LibraryHome';
import { UI_TEXT, type Lang } from './i18n';
import { buildFilterOptions, filterGames, loadGames, recentGames } from './library';
import type { BrandLogos, Game } from './types';

type ActiveView = 'library' | 'details';

// Aavishkaar logos ship in /public/brand (from the brand elements kit).
// Moms for Math has no logo file yet, so BrandMark draws a wordmark unless one is set.
const LOGOS: BrandLogos = {
  momsForMathLogo: (import.meta.env.VITE_MOMS_FOR_MATH_LOGO as string | undefined) || '',
  aavishkaarLogo:
    (import.meta.env.VITE_AAVISHKAAR_LOGO as string | undefined) || '/brand/aavishkaar-logo.png',
  aavishkaarLogoWhite: '/brand/aavishkaar-logo-white.png',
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
    setSelectedGame(null);
    setView('library');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSelectGame(game: Game) {
    setSelectedGame(game);
    setView('details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="min-h-screen bg-paper text-onyx flex flex-col pb-16 md:pb-0">
      {/* Top Bar (3-Zone Desktop Contract + Compact Mobile App Bar) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm shadow-[0_1px_0_rgba(60,60,61,0.08)]">
        <div className="brand-band" aria-hidden="true" />
        <div className="h-14 md:h-16 px-4 sm:px-6 lg:px-8">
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
            className="hidden md:flex items-center gap-6 text-sm font-semibold text-onyx-soft"
          >
            <button
              type="button"
              onClick={() => {
                setSelectedTopic('');
                setSelectedGame(null);
                setView('library');
              }}
              className={`hover:text-brand transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent ${
                view === 'library' && !selectedTopic
                  ? '!text-brand font-bold !border-brand'
                  : ''
              }`}
            >
              {t.navLibrary}
            </button>
            <button
              type="button"
              onClick={() => handleOpenTopicFromNav('Numeracy')}
              className={`hover:text-brand transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent ${
                view === 'library' && selectedTopic === 'Numeracy'
                  ? '!text-brand font-bold !border-brand'
                  : ''
              }`}
            >
              {t.navNumeracy}
            </button>
            <button
              type="button"
              onClick={() => handleOpenTopicFromNav('Shapes')}
              className={`hover:text-brand transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent ${
                view === 'library' && selectedTopic === 'Shapes'
                  ? '!text-brand font-bold !border-brand'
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
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 text-sm font-semibold text-onyx border-2 border-onyx/15 bg-white hover:border-xanthous hover:bg-xanthous-tint rounded-full transition-colors whitespace-nowrap shrink-0"
            >
              <Languages className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
              <span className={lang === 'en' ? 'font-hand' : ''}>{lang === 'en' ? 'हिन्दी' : 'English'}</span>
            </button>

          </div>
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
            onGradeChange={setSelectedGrade}
            onTopicChange={setSelectedTopic}
            onOutcomeChange={setSelectedOutcome}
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
      <footer className="relative mt-12 bg-onyx text-white overflow-hidden">
        <div className="brand-band" aria-hidden="true" />
        <img
          src="/brand/doodle-zigzag.png"
          alt=""
          aria-hidden="true"
          className="doodle absolute right-6 top-6 w-20 opacity-30 invert hidden sm:block"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BrandMark logos={logos} lang={lang} variant="footer" />
          <p className="font-hand text-sm text-white/75 text-center sm:text-right">{t.footerNote}</p>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-onyx/10 grid grid-cols-3 items-center"
      >
        <button
          type="button"
          onClick={() => {
            setSelectedTopic('');
            setSelectedGame(null);
            setView('library');
          }}
          className={`flex flex-col items-center justify-center h-full text-[11px] font-medium ${
            view === 'library' && !selectedTopic ? 'text-brand font-bold' : 'text-onyx-soft'
          }`}
        >
          <BookOpen className="w-5 h-5" />
          <span className="mt-0.5">{t.navLibrary}</span>
        </button>

        <button
          type="button"
          onClick={() => handleOpenTopicFromNav('Numeracy')}
          className={`flex flex-col items-center justify-center h-full text-[11px] font-medium ${
            view === 'library' && selectedTopic === 'Numeracy' ? 'text-brand font-bold' : 'text-onyx-soft'
          }`}
        >
          <Calculator className="w-5 h-5" />
          <span className="mt-0.5">{t.navNumeracy}</span>
        </button>

        <button
          type="button"
          onClick={() => handleOpenTopicFromNav('Shapes')}
          className={`flex flex-col items-center justify-center h-full text-[11px] font-medium ${
            view === 'library' && selectedTopic === 'Shapes' ? 'text-brand font-bold' : 'text-onyx-soft'
          }`}
        >
          <Shapes className="w-5 h-5" />
          <span className="mt-0.5">{t.navShapes}</span>
        </button>

      </nav>

    </div>
  );
}
