import { Bookmark, CalendarPlus, Check, Copy, Mail, MapPin, Pencil, Trash2, Users, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { CATEGORY_STYLES } from '../data/events';
import type { CampusEvent, RsvpRecord } from '../types/event';
import { downloadEventIcs } from '../utils/calendar';
import { EventArtwork } from './EventArtwork';

interface EventModalProps {
  event: CampusEvent | null;
  isSaved: boolean;
  rsvpRecord: RsvpRecord | null;
  onToggleSave: (eventId: string) => void;
  onOpenRsvp: (event: CampusEvent) => void;
  onEditEvent: (event: CampusEvent) => void;
  onDeleteCustomEvent: (eventId: string) => void;
  onClose: () => void;
}

export function EventModal({
  event,
  isSaved,
  rsvpRecord,
  onToggleSave,
  onOpenRsvp,
  onEditEvent,
  onDeleteCustomEvent,
  onClose,
}: EventModalProps) {
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setCopied(false);
    setConfirmDelete(false);
  }, [event?.id]);

  useEffect(() => {
    if (!event) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [event, onClose]);

  const handleCopySummary = async (current: CampusEvent) => {
    const summary = `${current.title}\n${current.displayDate} (${current.timeRange})\n${current.location}, ${current.building}\nHosted by ${current.organizer}`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AnimatePresence>
      {event && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-modal-title"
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
            className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-slate-200 bg-white shadow-xl sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close event details"
              className="absolute top-3.5 right-3.5 z-10 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white/95 text-slate-700 shadow-xs transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            {/* Visual Banner */}
            <div className="aspect-[16/9] w-full overflow-hidden border-b border-slate-200 bg-slate-100">
              <EventArtwork
                title={event.title}
                category={event.category}
                imageUrl={event.imageUrl}
                artworkVariant={event.artworkVariant}
              />
            </div>

            {/* Content */}
            <div className="p-5 sm:p-8">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                <span className={`font-semibold tracking-tight ${CATEGORY_STYLES[event.category].textColor}`}>
                  {event.category}
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <time dateTime={event.dateISO} className="font-mono font-medium text-slate-700 tabular-nums">
                  {event.displayDate}
                </time>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono text-slate-600 tabular-nums">{event.timeRange}</span>
                {rsvpRecord && (
                  <>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-semibold text-teal-700">
                      Registered ({rsvpRecord.confirmationCode})
                    </span>
                  </>
                )}
              </div>

              <h2
                id="event-modal-title"
                className="mt-2.5 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]"
              >
                {event.title}
              </h2>

              {/* Structured Key Info */}
              <dl className="mt-5 grid grid-cols-1 gap-3.5 border-y border-slate-200 py-4 text-sm sm:grid-cols-2">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Location</dt>
                    <dd className="font-medium text-slate-900">
                      {event.location}, {event.building}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Host & Access</dt>
                    <dd className="font-medium text-slate-900">{event.organizer}</dd>
                    <dd className="text-xs text-slate-600">{event.entryNote}</dd>
                  </div>
                </div>
              </dl>

              <div className="mt-5 space-y-4">
                <p className="text-base leading-[1.65] text-slate-700">{event.fullDescription}</p>

                <div>
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    What to expect
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-sm text-slate-600">
                    {event.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Modal Action Bar */}
              <div className="mt-7 flex flex-col gap-2.5 border-t border-slate-200 pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenRsvp(event);
                  }}
                  className={`inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold whitespace-nowrap transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                    rsvpRecord
                      ? 'border border-teal-700 bg-teal-50 text-teal-800 hover:bg-teal-100'
                      : 'bg-blue-700 text-white hover:bg-blue-800'
                  }`}
                >
                  {rsvpRecord ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Manage RSVP</span>
                    </>
                  ) : (
                    <>
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>RSVP & Get Email</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEditEvent(event);
                  }}
                  className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 whitespace-nowrap transition-all duration-150 hover:bg-slate-50 active:scale-[0.98] cursor-pointer"
                >
                  <Pencil className="h-4 w-4 text-slate-600" aria-hidden="true" />
                  <span>Edit Event</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleSave(event.id)}
                  aria-pressed={isSaved}
                  className={`inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                    isSaved
                      ? 'border-blue-700 bg-blue-50 text-blue-800 hover:bg-blue-100'
                      : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <Bookmark
                    className={`h-4 w-4 ${isSaved ? 'fill-blue-700 text-blue-700' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => downloadEventIcs(event)}
                  className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 whitespace-nowrap transition-all duration-150 hover:bg-slate-50 active:scale-[0.98] cursor-pointer"
                >
                  <CalendarPlus className="h-4 w-4 text-slate-600" aria-hidden="true" />
                  <span>Calendar</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopySummary(event)}
                  className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 whitespace-nowrap transition-all duration-150 hover:bg-slate-100 active:scale-[0.98] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-teal-700" aria-hidden="true" />
                      <span className="text-teal-800">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              {/* Optional delete for custom user-added events */}
              {event.isCustom && (
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-xs text-slate-500">You added this event in your browser.</span>
                  {!confirmDelete ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete Event</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteCustomEvent(event.id);
                          onClose();
                        }}
                        className="rounded-lg bg-rose-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-800 cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
