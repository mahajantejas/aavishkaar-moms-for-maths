import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, Trash2, X } from 'lucide-react';
import { api } from '../api';
import { STANDARD_GRADES, type Game } from '../types';

interface GameFormModalProps {
  initialGame: Game | null;
  existingTopics: string[];
  onClose: () => void;
  onSaved: (saved: Game, isNew: boolean) => void;
}

export function GameFormModal({
  initialGame,
  existingTopics,
  onClose,
  onSaved,
}: GameFormModalProps) {
  const isEdit = Boolean(initialGame);

  const [name, setName] = useState(initialGame?.name || '');
  const [grade, setGrade] = useState(initialGame?.grade || '');
  const [topic, setTopic] = useState(initialGame?.topic || 'Numeracy');
  const [customTopic, setCustomTopic] = useState('');
  const [learningOutcome, setLearningOutcome] = useState(initialGame?.learningOutcome || '');
  const [instructions, setInstructions] = useState(initialGame?.instructions || '');
  const [materials, setMaterials] = useState(initialGame?.materials || '');
  const [additionalNotes, setAdditionalNotes] = useState(initialGame?.additionalNotes || '');
  const [instagramUrl, setInstagramUrl] = useState(initialGame?.instagramUrl || '');
  const [youtubeUrl, setYoutubeUrl] = useState(initialGame?.youtubeUrl || '');
  const [thumbnailUrl, setThumbnailUrl] = useState(initialGame?.thumbnailUrl || '');

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const topicOptions = Array.from(
    new Set(['Numeracy', 'Shapes', 'Measurement', 'Data Handling', ...existingTopics])
  ).filter(Boolean);

  async function handleThumbnailChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setError('Thumbnail image must be 3 MB or smaller.');
      return;
    }
    setError('');
    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read file.'));
        reader.readAsDataURL(file);
      });
      const res = await api.uploadImage(dataUrl);
      setThumbnailUrl(res.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload thumbnail.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    const finalTopic = topic === '__custom__' ? customTopic.trim() : topic;
    if (!finalTopic) {
      setError('Please enter a Mathematics Topic.');
      return;
    }
    if (!learningOutcome.trim()) {
      setError('Learning Outcome is required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        grade: grade.trim(),
        topic: finalTopic,
        learningOutcome: learningOutcome.trim(),
        instructions: instructions.trim(),
        materials: materials.trim(),
        additionalNotes: additionalNotes.trim(),
        instagramUrl: instagramUrl.trim(),
        youtubeUrl: youtubeUrl.trim(),
        thumbnailUrl: thumbnailUrl.trim(),
      };

      if (initialGame) {
        const res = await api.updateGame(initialGame.id, payload);
        onSaved(res.game, false);
      } else {
        const res = await api.createGame(payload);
        onSaved(res.game, true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save game.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-form-title"
    >
      <div className="w-full sm:max-w-2xl bg-white rounded-t-3xl sm:rounded-2xl shadow-xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-200">
          <h2 id="game-form-title" className="font-display text-lg font-bold text-slate-900">
            {isEdit ? 'Edit Game Details' : 'Add a New Math Game'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="game-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Game Name
              </label>
              <input
                id="game-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Ten-Frame Hopscotch (optional if pending)"
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label htmlFor="game-grade" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Grade
              </label>
              <select
                id="game-grade"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="">Unassigned</option>
                {STANDARD_GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="game-topic" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Mathematics Topic <span className="text-red-600">*</span>
              </label>
              <select
                id="game-topic"
                value={topicOptions.includes(topic) ? topic : '__custom__'}
                onChange={(e) => {
                  if (e.target.value === '__custom__') {
                    setTopic('__custom__');
                  } else {
                    setTopic(e.target.value);
                  }
                }}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {topicOptions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
                <option value="__custom__">Other topic...</option>
              </select>
            </div>

            {topic === '__custom__' && (
              <div className="sm:col-span-2">
                <label
                  htmlFor="custom-topic"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Custom Mathematics Topic
                </label>
                <input
                  id="custom-topic"
                  type="text"
                  required
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder="Enter mathematics topic name"
                  className="w-full min-h-[44px] px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="game-lo" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Learning Outcome (LO) <span className="text-red-600">*</span>
            </label>
            <textarea
              id="game-lo"
              rows={3}
              required
              value={learningOutcome}
              onChange={(e) => setLearningOutcome(e.target.value)}
              placeholder="What concept or mathematical skill does this game build?"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="game-youtube"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                YouTube Video Link
              </label>
              <input
                id="game-youtube"
                type="url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://youtu.be/..."
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="game-instagram"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Instagram Video Link
              </label>
              <input
                id="game-instagram"
                type="url"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                placeholder="https://www.instagram.com/reel/..."
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="game-instructions"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Game Instructions <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <textarea
              id="game-instructions"
              rows={3}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Step-by-step instructions for parents and teachers"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="game-materials"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Materials Required <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <textarea
                id="game-materials"
                rows={2}
                value={materials}
                onChange={(e) => setMaterials(e.target.value)}
                placeholder="e.g., Pebbles, number cards, chalk"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="game-notes"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Additional Notes <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <textarea
                id="game-notes"
                rows={2}
                value={additionalNotes}
                onChange={(e) => setAdditionalNotes(e.target.value)}
                placeholder="Notes from compendium or facilitation tips"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {/* Thumbnail Upload */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-700">
              Thumbnail Image <span className="font-normal text-slate-500">(optional)</span>
            </span>
            <div className="flex flex-wrap items-center gap-4">
              {thumbnailUrl ? (
                <div className="relative w-36 aspect-video rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                  <img
                    src={thumbnailUrl}
                    alt="Thumbnail preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setThumbnailUrl('')}
                    aria-label="Remove thumbnail"
                    className="absolute top-1.5 right-1.5 w-7 h-7 rounded-lg bg-slate-900/75 text-white flex items-center justify-center hover:bg-slate-900"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : null}

              <label className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-sm font-semibold text-slate-700 cursor-pointer transition-colors">
                <ImagePlus className="w-4 h-4" />
                <span>{uploading ? 'Uploading...' : thumbnailUrl ? 'Change Thumbnail' : 'Upload Thumbnail'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleThumbnailChange}
                  disabled={uploading}
                  className="sr-only"
                />
              </label>
              <span className="text-xs text-slate-500">PNG, JPG, or WebP up to 3 MB</span>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
            >
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Game to Library'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
