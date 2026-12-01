import { Bookmark, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { CATEGORY_STYLES } from '../data/events';
import type { CampusEvent } from '../types/event';

interface FavouritesDrawerProps {
  isOpen: boolean;
  savedEvents: CampusEvent[];
  onClose: () => void;
  onSelectEvent: (event: CampusEvent) => void;
  onRemoveFavourite: (eventId: string) => void;
  onClearAll: () => void;
}

export function FavouritesDrawer({
  isOpen,
  savedEvents,
  onClose,
  onSelectEvent,
  onRemoveFavourite,
  onClearAll,
}: FavouritesDrawerProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setConfirmClear(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="favourites-drawer-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
              <div>
                <h2
                  id="favourites-drawer-title"
                  className="font-display text-lg font-bold text-slate-900"
                >
                  Saved Favourites
                </h2>
                <p className="text-xs text-slate-500">
                  Stored locally in your browser ·{' '}
                  <span className="font-mono font-medium text-slate-700 tabular-nums">
                    {savedEvents.length}
                  </span>{' '}
                  {savedEvents.length === 1 ? 'event' : 'events'}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close saved favourites drawer"
                className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {savedEvents.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400">
                    <Bookmark className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold text-slate-900">
                    No saved events yet
                  </h3>
                  <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-slate-600">
                    Select the Save button on any event card to bookmark it here for quick access.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-blue-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 cursor-pointer"
                  >
                    Explore Events
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-slate-200">
                  {savedEvents.map((event) => {
                    const style = CATEGORY_STYLES[event.category];
                    return (
                      <li key={event.id} className="py-4 first:pt-0 last:pb-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 text-xs">
                              <span className={`font-semibold ${style.textColor}`}>
                                {event.category}
                              </span>
                              <span className="text-slate-300" aria-hidden="true">
                                ·
                              </span>
                              <time
                                dateTime={event.dateISO}
                                className="font-mono text-slate-600 tabular-nums"
                              >
                                {event.displayDate}
                              </time>
                            </div>

                            <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onSelectEvent(event);
                                }}
                                className="text-left transition-colors hover:text-blue-700 cursor-pointer"
                              >
                                {event.title}
                              </button>
                            </h3>

                            <p className="mt-1 text-xs text-slate-600">
                              {event.location} · {event.timeRange}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveFavourite(event.id)}
                            aria-label={`Remove ${event.title} from saved favourites`}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer */}
            {savedEvents.length > 0 && (
              <div className="border-t border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
                {!confirmClear ? (
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setConfirmClear(true)}
                      className="min-h-[40px] text-xs font-semibold text-slate-600 transition-colors hover:text-rose-700 cursor-pointer"
                    >
                      Clear all saved
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex min-h-[42px] items-center rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-700">
                      Remove all {savedEvents.length} saved events?
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmClear(false)}
                        className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClearAll();
                          setConfirmClear(false);
                        }}
                        className="min-h-[38px] rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800 cursor-pointer"
                      >
                        Remove All
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
