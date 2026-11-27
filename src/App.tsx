import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Calculator, Languages, Plus, Shapes, ShieldCheck } from 'lucide-react';
import { api } from './api';
import { AdminDashboard } from './components/AdminDashboard';
import { BrandMark } from './components/BrandMark';
import { GameDetailsView } from './components/GameDetailsView';
import { GameFormModal } from './components/GameFormModal';
import { LibraryHome } from './components/LibraryHome';
import { UI_TEXT, type Lang } from './i18n';
import type { BrandLogos, FilterOptions, Game } from './types';

type ActiveView = 'library' | 'details' | 'admin';

export default function App() {
  const [lang, setLang] = useState<Lang>('en');
  const [logos, setLogos] = useState<BrandLogos>({
    momsForMathLogo: '',
    aavishkaarLogo: '',
  });

  const [view, setView] = useState<ActiveView>('library');
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  const [games, setGames] = useState<Game[]>([]);
  const [allGames, setAllGames] = useState<Game[]>([]);
  const [filters, setFilters] = useState<FilterOptions>({
    grades: [],
    hasUnassignedGrade: false,
    topics: [],
    learningOutcomes: [],
    totalGames: 0,
  });
  const [loadingGames, setLoadingGames] = useState(true);
  const [gamesError, setGamesError] = useState('');

  // Search & filter state
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [selectedOutcome, setSelectedOutcome] = useState('');

  // Admin modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<Game | null>(null);

  const t = UI_TEXT[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 200);
    return () => clearTimeout(timer);
  }, [search]);

  const loadLibraryMetadata = useCallback(async () => {
    try {
      const [brandRes, filterRes, allRes] = await Promise.all([
        api.getBrand(),
        api.getFilterOptions(),
        api.getGames(),
      ]);
      setLogos(brandRes);
      setFilters(filterRes);
      setAllGames(allRes.games);
    } catch {
      // handled in main games load
    }
  }, []);

  const loadFilteredGames = useCallback(async () => {
    setLoadingGames(true);
    setGamesError('');
    try {
      const res = await api.getGames({
        search: debouncedSearch,
        grade: selectedGrade,
        topic: selectedTopic,
        learningOutcome: selectedOutcome,
      });
      setGames(res.games);
    } catch (err) {
      setGamesError(err instanceof Error ? err.message : 'Unable to load games.');
    } finally {
      setLoadingGames(false);
    }
  }, [debouncedSearch, selectedGrade, selectedTopic, selectedOutcome]);

  useEffect(() => {
    loadLibraryMetadata();
  }, [loadLibraryMetadata]);

  useEffect(() => {
    loadFilteredGames();
  }, [loadFilteredGames]);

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

  async function handleGameSaved(saved: Game, isNew: boolean) {
    setFormOpen(false);
    setEditingGame(null);
    if (selectedGame && selectedGame.id === saved.id) {
      setSelectedGame(saved);
    }
    if (isNew) {
      handleClearFilters();
    }
    await Promise.all([loadLibraryMetadata(), loadFilteredGames()]);
  }

  async function handleDeleteGame(gameId: string) {
    await api.deleteGame(gameId);
    if (selectedGame?.id === gameId) {
      setSelectedGame(null);
      setView('library');
    }
    await Promise.all([loadLibraryMetadata(), loadFilteredGames()]);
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
            <button
              type="button"
              onClick={() => setView('admin')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 ${
                view === 'admin'
                  ? 'text-slate-900 font-semibold border-b-2 border-blue-600'
                  : ''
              }`}
            >
              {t.navAdmin}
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

            <button
              type="button"
              onClick={() => {
                setEditingGame(null);
                setFormOpen(true);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{t.addGame}</span>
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
            recentGames={allGames.slice(0, 3)}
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
            isAdmin={true}
            onBack={() => setView('library')}
            onEdit={(g) => {
              setEditingGame(g);
              setFormOpen(true);
            }}
          />
        )}

        {view === 'admin' && (
          <AdminDashboard
            games={allGames}
            logos={logos}
            lang={lang}
            onAddGame={() => {
              setEditingGame(null);
              setFormOpen(true);
            }}
            onEditGame={(g) => {
              setEditingGame(g);
              setFormOpen(true);
            }}
            onOpenGame={handleSelectGame}
            onDeleteGame={handleDeleteGame}
            onLogosUpdated={setLogos}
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
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-4 items-center"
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

        <button
          type="button"
          onClick={() => setView('admin')}
          className={`flex flex-col items-center justify-center h-full text-[11px] font-medium ${
            view === 'admin' ? 'text-blue-600' : 'text-slate-600'
          }`}
        >
          <ShieldCheck className="w-5 h-5" />
          <span className="mt-0.5">{t.navAdmin}</span>
        </button>
      </nav>

      {/* Add / Edit Game Modal */}
      {formOpen && (
        <GameFormModal
          initialGame={editingGame}
          existingTopics={filters.topics}
          onClose={() => {
            setFormOpen(false);
            setEditingGame(null);
          }}
          onSaved={handleGameSaved}
        />
      )}
    </div>
  );
}
