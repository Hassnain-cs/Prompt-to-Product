import { CalendarPlus, ImagePlus, Link2, RotateCcw, Save, Sparkles, Trash2, Upload, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { CATEGORIES, HERO_IMAGE_PATH } from '../data/events';
import type { ArtworkVariant, CampusEvent, EventCategory } from '../types/event';
import { processUploadedImage, validateImageUrl } from '../utils/image';
import { EventArtwork } from './EventArtwork';

interface EventFormModalProps {
  isOpen: boolean;
  editingEvent: CampusEvent | null;
  onClose: () => void;
  onSaveEvent: (event: CampusEvent, mode: 'create' | 'edit') => void;
  onResetEventOverride?: (eventId: string) => void;
}

const CATEGORY_ARTWORK: Record<EventCategory, ArtworkVariant> = {
  Technology: 'circuit-grid',
  Networking: 'orbit-nodes',
  Workshops: 'studio-layers',
  'Social Events': 'festival-waves',
  'Career Development': 'career-steps',
};

const ARTWORK_OPTIONS: Array<{ value: ArtworkVariant; label: string }> = [
  { value: 'circuit-grid', label: 'Circuit Grid' },
  { value: 'orbit-nodes', label: 'Network Nodes' },
  { value: 'studio-layers', label: 'Studio Layers' },
  { value: 'festival-waves', label: 'Festival Waves' },
  { value: 'career-steps', label: 'Career Steps' },
  { value: 'prism-blocks', label: 'Editorial Prism' },
  { value: 'compass-arcs', label: 'Compass Arcs' },
];

const CAMPUS_PHOTO_PRESETS: Array<{ label: string; url: string }> = [
  { label: 'Campus Quad', url: HERO_IMAGE_PATH },
  { label: 'Robotics Lab', url: '/src/assets/images/event_tech_hackathon_1796080489699.jpg' },
  { label: 'Atrium Mixer', url: '/src/assets/images/event_networking_mixer_1796080489970.jpg' },
  { label: 'Design Studio', url: '/src/assets/images/event_workshop_studio_1796080489785.jpg' },
  { label: 'Twilight Quad', url: '/src/assets/images/event_social_festival_1796080489933.jpg' },
  { label: 'Career Gallery', url: '/src/assets/images/event_career_fair_1796080491414.jpg' },
];

function formatDisplayDate(dateISO: string): string {
  const parts = dateISO.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateISO;
  const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
  return dateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function parseTimeRange(timeRange: string): { start: string; end: string } {
  const parts = timeRange.split(/[–-]/).map((s) => s.trim());
  const isTime = (val: string) => /^\d{2}:\d{2}$/.test(val);
  return {
    start: parts[0] && isTime(parts[0]) ? parts[0] : '15:00',
    end: parts[1] && isTime(parts[1]) ? parts[1] : '17:00',
  };
}

type ImageSourceTab = 'upload' | 'url' | 'gallery';

export function EventFormModal({
  isOpen,
  editingEvent,
  onClose,
  onSaveEvent,
  onResetEventOverride,
}: EventFormModalProps) {
  const isEditMode = Boolean(editingEvent);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EventCategory>('Technology');
  const [dateISO, setDateISO] = useState('2026-12-18');
  const [startTime, setStartTime] = useState('15:00');
  const [endTime, setEndTime] = useState('17:00');
  const [location, setLocation] = useState('');
  const [building, setBuilding] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [entryNote, setEntryNote] = useState('Open to all students');
  const [shortDescription, setShortDescription] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [highlightsRaw, setHighlightsRaw] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [artworkVariant, setArtworkVariant] = useState<ArtworkVariant>('circuit-grid');
  const [featured, setFeatured] = useState(false);

  const [imageTab, setImageTab] = useState<ImageSourceTab>('upload');
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [confirmResetDefault, setConfirmResetDefault] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingEvent) {
      const parsedTimes = parseTimeRange(editingEvent.timeRange);
      setTitle(editingEvent.title);
      setCategory(editingEvent.category);
      setDateISO(editingEvent.dateISO);
      setStartTime(parsedTimes.start);
      setEndTime(parsedTimes.end);
      setLocation(editingEvent.location);
      setBuilding(editingEvent.building);
      setOrganizer(editingEvent.organizer);
      setEntryNote(editingEvent.entryNote);
      setShortDescription(editingEvent.shortDescription);
      setFullDescription(editingEvent.fullDescription);
      setHighlightsRaw(editingEvent.highlights.join('\n'));
      setImageUrl(editingEvent.imageUrl || '');
      setUrlInput(editingEvent.imageUrl && !editingEvent.imageUrl.startsWith('data:') ? editingEvent.imageUrl : '');
      setArtworkVariant(editingEvent.artworkVariant);
      setFeatured(editingEvent.featured);
    } else {
      setTitle('');
      setCategory('Technology');
      setDateISO('2026-12-18');
      setStartTime('15:00');
      setEndTime('17:00');
      setLocation('');
      setBuilding('');
      setOrganizer('');
      setEntryNote('Open to all students');
      setShortDescription('');
      setFullDescription('');
      setHighlightsRaw('');
      setImageUrl('');
      setUrlInput('');
      setArtworkVariant('circuit-grid');
      setFeatured(false);
    }

    setImageTab('upload');
    setConfirmResetDefault(false);
    setErrorMessage(null);
  }, [isOpen, editingEvent]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleCategoryChange = (nextCategory: EventCategory) => {
    setCategory(nextCategory);
    if (!isEditMode && !imageUrl) {
      setArtworkVariant(CATEGORY_ARTWORK[nextCategory]);
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage(null);
    setIsProcessingImage(true);
    try {
      const compressedDataUrl = await processUploadedImage(file);
      setImageUrl(compressedDataUrl);
      setUrlInput('');
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to process the selected image.'
      );
    } finally {
      setIsProcessingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleApplyUrl = () => {
    setErrorMessage(null);
    const validated = validateImageUrl(urlInput);
    if (validated === null) {
      setErrorMessage(
        'Please enter a valid http(s) image URL or clear the field to use a geometric poster.'
      );
      return;
    }
    setImageUrl(validated);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!title.trim()) {
      setErrorMessage('Please enter an event title.');
      return;
    }
    if (!dateISO) {
      setErrorMessage('Please select an event date.');
      return;
    }
    if (!location.trim() || !building.trim()) {
      setErrorMessage('Please provide both the room/location and building name.');
      return;
    }
    if (!organizer.trim()) {
      setErrorMessage('Please enter the organizing club or host name.');
      return;
    }

    const cleanFull = fullDescription.trim() || shortDescription.trim();
    if (cleanFull.length < 15) {
      setErrorMessage('Please provide a description (at least 15 characters).');
      return;
    }

    const cleanShort =
      shortDescription.trim() ||
      (cleanFull.length > 140 ? `${cleanFull.slice(0, 137).trimEnd()}...` : cleanFull);

    // If user typed in the URL box without clicking Apply, validate it cleanly on submit
    let finalImageUrl = imageUrl;
    if (imageTab === 'url' && urlInput.trim() && urlInput.trim() !== imageUrl) {
      const validated = validateImageUrl(urlInput);
      if (validated === null) {
        setErrorMessage('The image URL provided is invalid. Please use a valid https:// image link.');
        return;
      }
      finalImageUrl = validated;
    }

    const parsedHighlights = highlightsRaw
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const savedEvent: CampusEvent = {
      id: editingEvent ? editingEvent.id : `evt-custom-${Date.now()}`,
      title: title.trim(),
      shortDescription: cleanShort,
      fullDescription: cleanFull,
      dateISO,
      displayDate: formatDisplayDate(dateISO),
      timeRange: `${startTime} – ${endTime}`,
      location: location.trim(),
      building: building.trim(),
      category,
      organizer: organizer.trim(),
      entryNote: entryNote.trim() || 'Open to all students',
      imageUrl: finalImageUrl || undefined,
      artworkVariant,
      featured,
      highlights:
        parsedHighlights.length > 0
          ? parsedHighlights
          : ['Student campus gathering', 'Open Q&A and community connection'],
      isCustom: editingEvent ? editingEvent.isCustom : true,
      isEdited: editingEvent && !editingEvent.isCustom ? true : editingEvent?.isEdited,
    };

    onSaveEvent(savedEvent, isEditMode ? 'edit' : 'create');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-form-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-5 shadow-xl sm:rounded-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-semibold text-blue-700">
                  {isEditMode ? 'Edit Event Details' : 'Community Submission'}
                </p>
                <h2
                  id="event-form-modal-title"
                  className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900"
                >
                  {isEditMode ? `Edit "${editingEvent?.title}"` : 'Add a Campus Event'}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {isEditMode
                    ? 'Update the cover image, schedule, descriptions, highlights, or venue below.'
                    : "Publish a new campus gathering to your browser's event directory."}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close event form"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
                >
                  {errorMessage}
                </div>
              )}

              {/* Cover Image & Artwork Editor */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      Cover Image & Artwork
                    </h3>
                    <p className="text-xs text-slate-500">
                      Upload a photo, link an image URL, pick a campus preset, or use a geometric poster.
                    </p>
                  </div>
                  {imageUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setImageUrl('');
                        setUrlInput('');
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Use Poster Only</span>
                    </button>
                  )}
                </div>

                {/* Live Cover Preview */}
                <div className="mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-start">
                  <div className="aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-white sm:col-span-5">
                    <EventArtwork
                      title={title || 'Event Preview'}
                      category={category}
                      imageUrl={imageUrl || undefined}
                      artworkVariant={artworkVariant}
                    />
                  </div>

                  <div className="space-y-3 sm:col-span-7">
                    {/* Source Switcher */}
                    <div className="flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1">
                      <button
                        type="button"
                        onClick={() => setImageTab('upload')}
                        className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                          imageTab === 'upload'
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Upload</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageTab('url')}
                        className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                          imageTab === 'url'
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Image URL</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageTab('gallery')}
                        className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                          imageTab === 'gallery'
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Presets</span>
                      </button>
                    </div>

                    {imageTab === 'upload' && (
                      <div className="space-y-2">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          onChange={handleFileUpload}
                          className="sr-only"
                          id="event-image-upload"
                        />
                        <label
                          htmlFor="event-image-upload"
                          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-600 hover:text-blue-700 cursor-pointer"
                        >
                          <Upload className="h-4 w-4" aria-hidden="true" />
                          <span>
                            {isProcessingImage
                              ? 'Optimizing image...'
                              : 'Choose image from device (PNG, JPG, WebP)'}
                          </span>
                        </label>
                      </div>
                    )}

                    {imageTab === 'url' && (
                      <div className="flex gap-2">
                        <input
                          type="url"
                          value={urlInput}
                          onChange={(e) => setUrlInput(e.target.value)}
                          placeholder="https://example.com/photo.jpg"
                          className="min-h-[42px] min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleApplyUrl}
                          className="min-h-[42px] shrink-0 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                        >
                          Apply
                        </button>
                      </div>
                    )}

                    {imageTab === 'gallery' && (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-3 gap-1.5">
                          {CAMPUS_PHOTO_PRESETS.map((preset) => (
                            <button
                              key={preset.url}
                              type="button"
                              onClick={() => {
                                setImageUrl(preset.url);
                                setUrlInput(preset.url);
                              }}
                              className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium truncate transition-colors cursor-pointer ${
                                imageUrl === preset.url
                                  ? 'border-blue-700 bg-blue-50 text-blue-800'
                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Fallback / Poster Style selector */}
                    <div>
                      <label htmlFor="event-poster-style" className="block text-xs font-medium text-slate-600">
                        Geometric Poster Style (shown when no photo is set)
                      </label>
                      <select
                        id="event-poster-style"
                        value={artworkVariant}
                        onChange={(e) => setArtworkVariant(e.target.value as ArtworkVariant)}
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-700 focus:outline-none cursor-pointer"
                      >
                        {ARTWORK_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Core Event Metadata */}
              <div>
                <label htmlFor="event-form-title" className="block text-sm font-semibold text-slate-800">
                  Event Title <span className="text-rose-600">*</span>
                </label>
                <input
                  id="event-form-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Campus Web Design Jam"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="event-form-category" className="block text-sm font-semibold text-slate-800">
                    Category <span className="text-rose-600">*</span>
                  </label>
                  <select
                    id="event-form-category"
                    value={category}
                    onChange={(e) => handleCategoryChange(e.target.value as EventCategory)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 focus:outline-none cursor-pointer"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="event-form-date" className="block text-sm font-semibold text-slate-800">
                    Date <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="event-form-date"
                    type="date"
                    required
                    value={dateISO}
                    onChange={(e) => setDateISO(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="event-form-start" className="block text-sm font-semibold text-slate-800">
                    Start Time
                  </label>
                  <input
                    id="event-form-start"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="event-form-end" className="block text-sm font-semibold text-slate-800">
                    End Time
                  </label>
                  <input
                    id="event-form-end"
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="event-form-location" className="block text-sm font-semibold text-slate-800">
                    Room or Spot <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="event-form-location"
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Innovation Lounge 202"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="event-form-building" className="block text-sm font-semibold text-slate-800">
                    Campus Building <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="event-form-building"
                    type="text"
                    required
                    value={building}
                    onChange={(e) => setBuilding(e.target.value)}
                    placeholder="e.g., Alder Student Union"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="event-form-organizer" className="block text-sm font-semibold text-slate-800">
                    Organizer / Club <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="event-form-organizer"
                    type="text"
                    required
                    value={organizer}
                    onChange={(e) => setOrganizer(e.target.value)}
                    placeholder="e.g., Student Design Guild"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="event-form-entry" className="block text-sm font-semibold text-slate-800">
                    Access / Entry Note
                  </label>
                  <input
                    id="event-form-entry"
                    type="text"
                    value={entryNote}
                    onChange={(e) => setEntryNote(e.target.value)}
                    placeholder="e.g., Free admission · Snacks included"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 focus:outline-none"
                  />
                </div>
              </div>

              {/* Short & Full Descriptions */}
              <div>
                <label htmlFor="event-form-short" className="block text-sm font-semibold text-slate-800">
                  Card Summary{' '}
                  <span className="font-normal text-slate-500">
                    (optional — auto-generated from full description if blank)
                  </span>
                </label>
                <input
                  id="event-form-short"
                  type="text"
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="One-sentence summary shown on event cards"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="event-form-full" className="block text-sm font-semibold text-slate-800">
                  Full Description <span className="text-rose-600">*</span>
                </label>
                <textarea
                  id="event-form-full"
                  rows={3}
                  required
                  value={fullDescription}
                  onChange={(e) => setFullDescription(e.target.value)}
                  placeholder="Share what students will do, learn, or experience at this event..."
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="event-form-highlights" className="block text-sm font-semibold text-slate-800">
                  Highlights <span className="font-normal text-slate-500">(optional, one per line)</span>
                </label>
                <textarea
                  id="event-form-highlights"
                  rows={3}
                  value={highlightsRaw}
                  onChange={(e) => setHighlightsRaw(e.target.value)}
                  placeholder="Hands-on starter session&#10;Free refreshments provided"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 focus:outline-none"
                />
              </div>

              {/* Featured Toggle */}
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-700"
                />
                <div className="flex items-center gap-2 text-sm">
                  <Sparkles className="h-4 w-4 text-blue-700" aria-hidden="true" />
                  <span className="font-medium text-slate-800">
                    Include in Featured Campus Highlights
                  </span>
                </div>
              </label>

              {/* Actions */}
              <div className="flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  {editingEvent && !editingEvent.isCustom && editingEvent.isEdited && onResetEventOverride && (
                    !confirmResetDefault ? (
                      <button
                        type="button"
                        onClick={() => setConfirmResetDefault(true)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-rose-700 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Restore original sample event</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmResetDefault(false)}
                          className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onResetEventOverride(editingEvent.id);
                            onClose();
                          }}
                          className="rounded-lg bg-rose-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-800 cursor-pointer"
                        >
                          Confirm Restore
                        </button>
                      </div>
                    )
                  )}
                </div>

                <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isProcessingImage}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
                  >
                    {isEditMode ? (
                      <>
                        <Save className="h-4 w-4" aria-hidden="true" />
                        <span>Save Changes</span>
                      </>
                    ) : (
                      <>
                        <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                        <span>Publish Event</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
