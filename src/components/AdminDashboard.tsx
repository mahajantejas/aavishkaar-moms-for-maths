import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  FileSpreadsheet,
  Image,
  ImagePlus,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { api } from '../api';
import {
  getLocalizedGameText,
  translateGrade,
  translateTopic,
  UI_TEXT,
  type Lang,
} from '../i18n';
import type { BrandLogos, Game, ImportReportData } from '../types';

interface AdminDashboardProps {
  games: Game[];
  logos: BrandLogos;
  lang: Lang;
  onAddGame: () => void;
  onEditGame: (game: Game) => void;
  onOpenGame: (game: Game) => void;
  onDeleteGame: (gameId: string) => Promise<void>;
  onLogosUpdated: (logos: BrandLogos) => void;
}

export function AdminDashboard({
  games,
  logos,
  lang,
  onAddGame,
  onEditGame,
  onOpenGame,
  onDeleteGame,
  onLogosUpdated,
}: AdminDashboardProps) {
  const t = UI_TEXT[lang];
  const [activeTab, setActiveTab] = useState<'games' | 'audit' | 'logos'>('games');
  const [adminSearch, setAdminSearch] = useState('');
  const [completenessFilter, setCompletenessFilter] = useState<
    'all' | 'missing_name' | 'missing_grade' | 'missing_video'
  >('all');
  const [confirmDeleteGame, setConfirmDeleteGame] = useState<Game | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [reportData, setReportData] = useState<ImportReportData | null>(null);
  const [adminError, setAdminError] = useState('');
  const [logoUploading, setLogoUploading] = useState<'moms_for_math_logo' | 'aavishkaar_logo' | null>(
    null
  );

  useEffect(() => {
    if (activeTab === 'audit' && !reportData) {
      api
        .getImportReport()
        .then(setReportData)
        .catch((err) => setAdminError(err.message));
    }
  }, [activeTab, reportData]);

  const filteredGames = useMemo(() => {
    const q = adminSearch.trim().toLowerCase();
    return games.filter((g) => {
      if (completenessFilter === 'missing_name' && g.name.trim()) return false;
      if (completenessFilter === 'missing_grade' && g.grade.trim()) return false;
      if (completenessFilter === 'missing_video' && (g.youtubeUrl || g.instagramUrl)) return false;
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.learningOutcome.toLowerCase().includes(q) ||
        g.topic.toLowerCase().includes(q) ||
        g.grade.toLowerCase().includes(q)
      );
    });
  }, [games, adminSearch, completenessFilter]);

  async function handleConfirmDelete() {
    if (!confirmDeleteGame) return;
    setDeleting(true);
    setAdminError('');
    try {
      await onDeleteGame(confirmDeleteGame.id);
      setConfirmDeleteGame(null);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Unable to delete game.');
    } finally {
      setDeleting(false);
    }
  }

  async function handleLogoUpload(
    slot: 'moms_for_math_logo' | 'aavishkaar_logo',
    e: ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setAdminError('Logo file must be 3 MB or smaller.');
      return;
    }
    setAdminError('');
    setLogoUploading(slot);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.readAsDataURL(file);
      });
      const uploaded = await api.uploadImage(dataUrl);
      await api.updateBrandLogo(slot, uploaded.url);
      onLogosUpdated({
        ...logos,
        ...(slot === 'moms_for_math_logo'
          ? { momsForMathLogo: uploaded.url }
          : { aavishkaarLogo: uploaded.url }),
      });
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Failed to update logo.');
    } finally {
      setLogoUploading(null);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            {t.adminTitle}
          </h1>
          <p className="text-sm text-slate-600 mt-1">{t.adminSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={onAddGame}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t.addNewGame}</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-full sm:w-fit overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('games')}
          className={`min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'games'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {t.gamesLibraryTab(games.length)}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('audit')}
          className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'audit'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>{t.importAuditTab}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('logos')}
          className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'logos'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Image className="w-4 h-4" />
          <span>{t.brandLogosTab}</span>
        </button>
      </div>

      {adminError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {adminError}
        </div>
      )}

      {/* TAB 1: MANAGE GAMES */}
      {activeTab === 'games' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={adminSearch}
                  onChange={(e) => setAdminSearch(e.target.value)}
                  placeholder={t.filterAdminPlaceholder}
                  className="w-full min-h-[44px] pl-10 pr-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { key: 'all', label: t.filterAll },
                    { key: 'missing_name', label: t.filterNeedsName },
                    { key: 'missing_grade', label: t.filterNeedsGrade },
                    { key: 'missing_video', label: t.filterNoVideo },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setCompletenessFilter(item.key)}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                      completenessFilter === item.key
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            {filteredGames.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-600">{t.noGamesMatch}</div>
            ) : (
              <div className="divide-y divide-slate-200">
                {filteredGames.map((game) => {
                  const { title, outcome } = getLocalizedGameText(
                    game.id,
                    game.name,
                    game.learningOutcome,
                    lang
                  );
                  const platformLabel = game.youtubeUrl
                    ? game.instagramUrl
                      ? `${t.youtubeVideo} & ${t.instagramVideo}`
                      : t.youtubeVideo
                    : game.instagramUrl
                      ? t.instagramVideo
                      : t.videoPending;

                  return (
                    <div
                      key={game.id}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                          <span className="font-semibold text-slate-700 tabular-nums">
                            {translateGrade(game.grade, lang)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-blue-700">
                            {translateTopic(game.topic || 'Mathematics', lang)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{platformLabel}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenGame(game)}
                          className="text-left font-display text-base font-semibold text-slate-900 hover:text-blue-700 transition-colors line-clamp-1"
                        >
                          {title}
                        </button>

                        <p className="text-xs text-slate-600 line-clamp-1">{outcome}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenGame(game)}
                          aria-label={t.viewDetails}
                          className="min-w-[44px] min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 inline-flex items-center justify-center"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditGame(game)}
                          className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>{t.edit}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteGame(game)}
                          aria-label={t.deleteAction}
                          className="min-w-[44px] min-h-[44px] px-3 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-700 inline-flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: IMPORT AUDIT SUMMARY */}
      {activeTab === 'audit' && (
        <div className="space-y-6">
          {reportData ? (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
                  <p className="text-xs font-medium text-slate-500">Total Imported Entries</p>
                  <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                    {reportData.liveStats.totalGames}
                  </p>
                  <p className="text-xs text-slate-600 mt-1 tabular-nums">
                    {reportData.summary.youtubeVideos} YouTube ·{' '}
                    {reportData.summary.instagramReelsOrPosts} Instagram ·{' '}
                    {reportData.summary.unlinkedConceptRows} unlinked
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
                  <p className="text-xs font-medium text-slate-500">Missing Game Name</p>
                  <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                    {reportData.liveStats.missingName}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    Crisp concept titles applied to all entries
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
                  <p className="text-xs font-medium text-slate-500">Missing Grade</p>
                  <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                    {reportData.liveStats.missingGrade}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    Grades 1–5 mapped from compendium pages
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
                  <p className="text-xs font-medium text-slate-500">Missing Video Links</p>
                  <p className="font-display text-2xl font-bold text-amber-700 mt-1 tabular-nums">
                    {reportData.liveStats.missingVideo}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    Curriculum concepts awaiting video links
                  </p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Spreadsheet Import Audit &amp; Flagged Items
                </h2>
                <div className="divide-y divide-slate-200">
                  {reportData.summary.flaggedIssues.map((issue) => (
                    <div key={issue.category} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                          {issue.category}
                        </span>
                        <span className="text-xs font-semibold text-slate-600 tabular-nums">
                          {issue.count} entries
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">{issue.description}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700">
                  <strong className="font-semibold text-slate-900">
                    Misplaced Domain Entry Flagged:
                  </strong>{' '}
                  {reportData.summary.misplacedRowNote}
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-600">
              Loading import audit report...
            </div>
          )}
        </div>
      )}

      {/* TAB 3: BRAND LOGOS */}
      {activeTab === 'logos' && (
        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5 max-w-2xl">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">Official Brand Logos</h2>
            <p className="text-sm text-slate-600 mt-1">
              Upload the official Moms for Math and Aavishkaar logo files (PNG, JPG, or WebP). They
              are displayed without distortion across the library.
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  Moms for Math Logo (Primary)
                </span>
                {logos.momsForMathLogo && (
                  <img
                    src={logos.momsForMathLogo}
                    alt="Moms for Math logo"
                    referrerPolicy="no-referrer"
                    className="h-9 w-auto max-w-[140px] object-contain"
                  />
                )}
              </div>
              <label className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer">
                <ImagePlus className="w-4 h-4" />
                <span>
                  {logoUploading === 'moms_for_math_logo'
                    ? 'Uploading...'
                    : logos.momsForMathLogo
                      ? 'Replace Moms for Math Logo'
                      : 'Upload Moms for Math Logo'}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleLogoUpload('moms_for_math_logo', e)}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  Aavishkaar Logo (Parent Organisation)
                </span>
                {logos.aavishkaarLogo && (
                  <img
                    src={logos.aavishkaarLogo}
                    alt="Aavishkaar logo"
                    referrerPolicy="no-referrer"
                    className="h-8 w-auto max-w-[140px] object-contain"
                  />
                )}
              </div>
              <label className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer">
                <ImagePlus className="w-4 h-4" />
                <span>
                  {logoUploading === 'aavishkaar_logo'
                    ? 'Uploading...'
                    : logos.aavishkaarLogo
                      ? 'Replace Aavishkaar Logo'
                      : 'Upload Aavishkaar Logo'}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleLogoUpload('aavishkaar_logo', e)}
                  className="sr-only"
                />
              </label>
            </div>
          </div>
        </section>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteGame && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
        >
          <div className="w-full max-w-md bg-white rounded-2xl p-6 space-y-4 shadow-xl">
            <h3 id="delete-confirm-title" className="font-display text-lg font-bold text-slate-900">
              {t.deleteGameTitle}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">{t.deleteGameConfirm}</p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteGame(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold"
              >
                {deleting ? t.deleting : t.deleteAction}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
