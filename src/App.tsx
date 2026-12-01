import type { User } from 'firebase/auth';
import { Bookmark, CheckCircle2, Plus } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { EventCard } from './components/EventCard';
import { EventFormModal } from './components/EventFormModal';
import { EventModal } from './components/EventModal';
import { FavouritesDrawer } from './components/FavouritesDrawer';
import { FeaturedSpotlight } from './components/FeaturedSpotlight';
import { FilterToolbar, type FilterOption, type SortOption } from './components/FilterToolbar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { RsvpModal } from './components/RsvpModal';
import { CAMPUS_EVENTS, CATEGORIES } from './data/events';
import {
  clearGmailAccessToken,
  getGmailAccessToken,
  initGoogleAuth,
  signInWithGoogle,
  signOutGoogle,
} from './services/googleAuth';
import type { CampusEvent, EventCategory, RsvpRecord } from './types/event';

const FAVOURITES_STORAGE_KEY = 'campusconnect_favourites_v1';
const CUSTOM_EVENTS_STORAGE_KEY = 'campusconnect_custom_events_v1';
const EVENT_OVERRIDES_STORAGE_KEY = 'campusconnect_event_overrides_v1';
const RSVPS_STORAGE_KEY = 'campusconnect_rsvps_v1';

function loadCustomEvents(): CampusEvent[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_EVENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CampusEvent =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as CampusEvent).id === 'string' &&
        typeof (item as CampusEvent).title === 'string'
    );
  } catch {
    return [];
  }
}

function loadEventOverrides(): Record<string, CampusEvent> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(EVENT_OVERRIDES_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {};
    return parsed as Record<string, CampusEvent>;
  } catch {
    return {};
  }
}

function loadSavedIds(validIds: Set<string>): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FAVOURITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string' && validIds.has(id));
  } catch {
    return [];
  }
}

function loadRsvps(): Record<string, RsvpRecord> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(RSVPS_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {};
    return parsed as Record<string, RsvpRecord>;
  } catch {
    return {};
  }
}

export default function App() {
  const [customEvents, setCustomEvents] = useState<CampusEvent[]>(loadCustomEvents);
  const [eventOverrides, setEventOverrides] =
    useState<Record<string, CampusEvent>>(loadEventOverrides);

  const allEvents = useMemo(
    () => [
      ...customEvents,
      ...CAMPUS_EVENTS.map((evt) =>
        eventOverrides[evt.id] ? { ...eventOverrides[evt.id], isEdited: true } : evt
      ),
    ],
    [customEvents, eventOverrides]
  );

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    const initialIds = new Set([...loadCustomEvents(), ...CAMPUS_EVENTS].map((e) => e.id));
    return loadSavedIds(initialIds);
  });

  const [rsvps, setRsvps] = useState<Record<string, RsvpRecord>>(loadRsvps);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FilterOption>('All');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('date');

  const [activeEvent, setActiveEvent] = useState<CampusEvent | null>(() => {
    if (typeof window === 'undefined') return null;
    const eventParam = new URLSearchParams(window.location.search).get('event');
    if (!eventParam) return null;
    const custom = loadCustomEvents();
    const overrides = loadEventOverrides();
    const initialAll = [
      ...custom,
      ...CAMPUS_EVENTS.map((evt) =>
        overrides[evt.id] ? { ...overrides[evt.id], isEdited: true } : evt
      ),
    ];
    return initialAll.find((e) => e.id === eventParam) || null;
  });
  const [rsvpTargetEvent, setRsvpTargetEvent] = useState<CampusEvent | null>(null);
  const [isEventFormOpen, setIsEventFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CampusEvent | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; kind: 'save' | 'rsvp' } | null>(null);

  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [hasGmailToken, setHasGmailToken] = useState<boolean>(
    () => Boolean(getGmailAccessToken())
  );

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const unsubscribe = initGoogleAuth(
      (user) => {
        setGoogleUser(user);
        setHasGmailToken(Boolean(getGmailAccessToken()));
      },
      (user) => {
        setGoogleUser(user);
        setHasGmailToken(false);
      }
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CUSTOM_EVENTS_STORAGE_KEY, JSON.stringify(customEvents));
    } catch {
      showToast('Storage limit reached while saving custom events', 'save');
    }
  }, [customEvents]);

  useEffect(() => {
    try {
      window.localStorage.setItem(EVENT_OVERRIDES_STORAGE_KEY, JSON.stringify(eventOverrides));
    } catch {
      showToast('Storage limit reached — try a smaller image file', 'save');
    }
  }, [eventOverrides]);

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage errors gracefully
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(RSVPS_STORAGE_KEY, JSON.stringify(rsvps));
    } catch {
      // Ignore storage errors gracefully
    }
  }, [rsvps]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (message: string, kind: 'save' | 'rsvp' = 'save') => {
    setToast({ message, kind });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  };

  const toggleSave = (eventId: string) => {
    const targetEvent = allEvents.find((evt) => evt.id === eventId);
    const isCurrentlySaved = savedIds.includes(eventId);

    setSavedIds((prev) =>
      prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]
    );

    if (targetEvent) {
      showToast(
        isCurrentlySaved
          ? `Removed "${targetEvent.title}" from favourites`
          : `Saved "${targetEvent.title}" to browser favourites`,
        'save'
      );
    }
  };

  const clearAllFavourites = () => {
    setSavedIds([]);
    showToast('Cleared all saved favourites', 'save');
  };

  const handleOpenCreateEvent = () => {
    setEditingEvent(null);
    setIsEventFormOpen(true);
  };

  const handleOpenEditEvent = (event: CampusEvent) => {
    setEditingEvent(event);
    setIsEventFormOpen(true);
  };

  const handleSaveEvent = (savedEvent: CampusEvent, mode: 'create' | 'edit') => {
    if (mode === 'create') {
      setCustomEvents((prev) => [savedEvent, ...prev]);
      setSelectedCategory('All');
      setShowSavedOnly(false);
      showToast(`Added "${savedEvent.title}" to the directory`, 'rsvp');
      return;
    }

    if (savedEvent.isCustom) {
      setCustomEvents((prev) =>
        prev.map((item) => (item.id === savedEvent.id ? savedEvent : item))
      );
    } else {
      setEventOverrides((prev) => ({
        ...prev,
        [savedEvent.id]: savedEvent,
      }));
    }

    if (activeEvent?.id === savedEvent.id) {
      setActiveEvent(savedEvent);
    }
    showToast(`Saved changes to "${savedEvent.title}"`, 'rsvp');
  };

  const handleResetEventOverride = (eventId: string) => {
    setEventOverrides((prev) => {
      const next = { ...prev };
      delete next[eventId];
      return next;
    });
    const original = CAMPUS_EVENTS.find((e) => e.id === eventId);
    if (original) {
      showToast(`Restored "${original.title}" to original details`, 'save');
    }
  };

  const handleDeleteCustomEvent = (eventId: string) => {
    const target = customEvents.find((e) => e.id === eventId);
    setCustomEvents((prev) => prev.filter((e) => e.id !== eventId));
    setSavedIds((prev) => prev.filter((id) => id !== eventId));
    setRsvps((prev) => {
      const next = { ...prev };
      delete next[eventId];
      return next;
    });
    if (target) {
      showToast(`Deleted "${target.title}"`, 'save');
    }
  };

  const handleGoogleSignIn = async () => {
    const result = await signInWithGoogle();
    setGoogleUser(result.user);
    setHasGmailToken(Boolean(result.accessToken));
    return result;
  };

  const handleGoogleSignOut = async () => {
    await signOutGoogle();
    setGoogleUser(null);
    setHasGmailToken(false);
  };

  const handleAuthInvalidated = () => {
    clearGmailAccessToken();
    setHasGmailToken(false);
  };

  const handleRsvpConfirmed = (record: RsvpRecord) => {
    setRsvps((prev) => ({
      ...prev,
      [record.eventId]: record,
    }));
    showToast(`RSVP confirmed & email sent to ${record.email}`, 'rsvp');
  };

  const handleCancelRsvp = (eventId: string) => {
    setRsvps((prev) => {
      const next = { ...prev };
      delete next[eventId];
      return next;
    });
    setRsvpTargetEvent(null);
    showToast('Registration cancelled', 'save');
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setShowSavedOnly(false);
    setSortBy('date');
  };

  const handleFocusSearch = () => {
    const directoryEl = document.getElementById('directory');
    if (directoryEl) {
      directoryEl.scrollIntoView({ behavior: 'smooth' });
    }
    window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 250);
  };

  const handleFooterCategorySelect = (category: EventCategory) => {
    setSelectedCategory(category);
    setShowSavedOnly(false);
  };

  const featuredEvents = useMemo(
    () => allEvents.filter((event) => event.featured),
    [allEvents]
  );

  const savedEvents = useMemo(
    () => allEvents.filter((event) => savedIds.includes(event.id)),
    [allEvents, savedIds]
  );

  const rsvpIds = useMemo(() => Object.keys(rsvps), [rsvps]);

  const categoryCounts = useMemo(() => {
    const counts: Record<FilterOption, number> = {
      All: allEvents.length,
      Technology: 0,
      Networking: 0,
      Workshops: 0,
      'Social Events': 0,
      'Career Development': 0,
    };
    for (const evt of allEvents) {
      counts[evt.category] += 1;
    }
    return counts;
  }, [allEvents]);

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = allEvents.filter((event) => {
      if (selectedCategory !== 'All' && event.category !== selectedCategory) {
        return false;
      }
      if (showSavedOnly && !savedIds.includes(event.id)) {
        return false;
      }
      if (!query) return true;

      const searchableText = [
        event.title,
        event.shortDescription,
        event.fullDescription,
        event.location,
        event.building,
        event.organizer,
        event.category,
        event.displayDate,
      ]
        .join(' ')
        .toLowerCase();

      return searchableText.includes(query);
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      return a.dateISO.localeCompare(b.dateISO);
    });
  }, [allEvents, searchQuery, selectedCategory, showSavedOnly, savedIds, sortBy]);

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="min-h-screen bg-[#F7F8FA] text-slate-900">
        <Header
          savedCount={savedIds.length}
          onOpenSaved={() => setIsDrawerOpen(true)}
          onResetToAll={resetFilters}
        />

        <main>
          <Hero
            totalEvents={allEvents.length}
            savedCount={savedIds.length}
            rsvpCount={rsvpIds.length}
            onFocusSearch={handleFocusSearch}
            onOpenSaved={() => setIsDrawerOpen(true)}
            onOpenAddEvent={handleOpenCreateEvent}
          />

          <FeaturedSpotlight
            events={featuredEvents}
            savedIds={savedIds}
            rsvpIds={rsvpIds}
            onToggleSave={toggleSave}
            onSelectEvent={setActiveEvent}
            onOpenRsvp={setRsvpTargetEvent}
            onEditEvent={handleOpenEditEvent}
          />

          {/* Main Campus Event Directory */}
          <section id="directory" className="py-14 sm:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-blue-700">
                    Campus Event Directory
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
                    Explore Upcoming Events
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                    Filter by interest area, add or edit event details, save favourites, or RSVP
                    for an instant Gmail confirmation.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleOpenCreateEvent}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 shadow-xs transition-all duration-150 hover:bg-blue-800 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer"
                >
                  <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Add Event</span>
                </button>
              </div>

              <FilterToolbar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                searchInputRef={searchInputRef}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                showSavedOnly={showSavedOnly}
                onToggleSavedOnly={() => setShowSavedOnly((prev) => !prev)}
                sortBy={sortBy}
                onSortChange={setSortBy}
                categoryCounts={categoryCounts}
                savedCount={savedIds.length}
                visibleCount={filteredEvents.length}
                totalCount={allEvents.length}
                onResetFilters={resetFilters}
              />

              {filteredEvents.length > 0 ? (
                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
                  <AnimatePresence mode="popLayout">
                    {filteredEvents.map((event) => (
                      <EventCard
                        key={event.id}
                        event={event}
                        isSaved={savedIds.includes(event.id)}
                        isRsvped={Boolean(rsvps[event.id])}
                        onToggleSave={toggleSave}
                        onSelectEvent={setActiveEvent}
                        onOpenRsvp={setRsvpTargetEvent}
                        onEditEvent={handleOpenEditEvent}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-2xs">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    No matching campus events found
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                    {showSavedOnly && savedIds.length === 0
                      ? 'You have not saved any events to your favourites yet. Browse all events and select Save on any card.'
                      : 'Try adjusting your search keywords or switching back to all event categories.'}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex min-h-[44px] items-center rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 cursor-pointer"
                    >
                      Show All {allEvents.length} Events
                    </button>
                    {CATEGORIES.includes(selectedCategory as EventCategory) && (
                      <button
                        type="button"
                        onClick={() => setSelectedCategory('All')}
                        className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
                      >
                        Clear Category Filter
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </section>
        </main>

        <Footer onSelectCategory={handleFooterCategorySelect} />

        <EventModal
          event={activeEvent}
          isSaved={activeEvent ? savedIds.includes(activeEvent.id) : false}
          rsvpRecord={activeEvent ? rsvps[activeEvent.id] || null : null}
          onToggleSave={toggleSave}
          onOpenRsvp={setRsvpTargetEvent}
          onEditEvent={handleOpenEditEvent}
          onDeleteCustomEvent={handleDeleteCustomEvent}
          onClose={() => {
            setActiveEvent(null);
            if (typeof window !== 'undefined' && window.location.search.includes('event=')) {
              const url = new URL(window.location.href);
              url.searchParams.delete('event');
              window.history.replaceState({}, '', url.pathname + url.search + url.hash);
            }
          }}
        />

        <EventFormModal
          isOpen={isEventFormOpen}
          editingEvent={editingEvent}
          onClose={() => {
            setIsEventFormOpen(false);
            setEditingEvent(null);
          }}
          onSaveEvent={handleSaveEvent}
          onResetEventOverride={handleResetEventOverride}
        />

        <RsvpModal
          event={rsvpTargetEvent}
          existingRsvp={rsvpTargetEvent ? rsvps[rsvpTargetEvent.id] || null : null}
          googleUser={googleUser}
          hasGmailToken={hasGmailToken}
          onGetAccessToken={getGmailAccessToken}
          onGoogleSignIn={handleGoogleSignIn}
          onGoogleSignOut={handleGoogleSignOut}
          onAuthInvalidated={handleAuthInvalidated}
          onRsvpConfirmed={handleRsvpConfirmed}
          onCancelRsvp={handleCancelRsvp}
          onClose={() => setRsvpTargetEvent(null)}
        />

        <FavouritesDrawer
          isOpen={isDrawerOpen}
          savedEvents={savedEvents}
          onClose={() => setIsDrawerOpen(false)}
          onSelectEvent={setActiveEvent}
          onRemoveFavourite={toggleSave}
          onClearAll={clearAllFavourites}
        />

        {/* Subtle transient feedback toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="fixed right-4 bottom-4 left-4 z-40 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white shadow-lg sm:left-auto"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                {toast.kind === 'rsvp' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
                ) : (
                  <Bookmark className="h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
                )}
                <span className="truncate font-medium">{toast.message}</span>
              </div>
              {toast.kind === 'save' && (
                <button
                  type="button"
                  onClick={() => {
                    setToast(null);
                    setIsDrawerOpen(true);
                  }}
                  className="shrink-0 text-xs font-semibold text-blue-300 underline underline-offset-4 hover:text-white cursor-pointer"
                >
                  View Saved
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
