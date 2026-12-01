import { ArrowDown, Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { HERO_IMAGE_PATH } from '../data/events';

interface HeroProps {
  totalEvents: number;
  savedCount: number;
  rsvpCount: number;
  onFocusSearch: () => void;
  onOpenSaved: () => void;
  onOpenAddEvent: () => void;
}

export function Hero({
  totalEvents,
  savedCount,
  rsvpCount,
  onFocusSearch,
  onOpenSaved,
  onOpenAddEvent,
}: HeroProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section id="welcome" className="border-b border-slate-200/90 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left column: Welcome message & primary actions */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-sm font-semibold text-blue-700">
                Student Event Discovery · Fall 2026 Prototype
              </p>
              <h1 className="mt-3.5 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[3rem] lg:leading-[1.08] [text-wrap:balance]">
                Welcome to CampusConnect. Find what is happening across campus.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-[1.65] text-slate-600 sm:text-[17px]">
                Explore student-led tech sprints, career portfolio reviews, creative studio
                workshops, networking mixers, and quad concerts. Add your own campus event, RSVP
                to reserve your spot, and receive an email confirmation via Gmail.
              </p>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href="#directory"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 shadow-xs transition-all duration-150 hover:bg-blue-800 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <span>Browse All Events</span>
                <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onOpenAddEvent}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0 transition-all duration-150 hover:border-slate-400 hover:bg-slate-50 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer"
              >
                <Plus className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
                <span>Add Event</span>
              </button>

              <button
                type="button"
                onClick={onFocusSearch}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-transparent px-3 py-3 text-sm font-semibold text-slate-600 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer"
              >
                <Search className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                <span>Search</span>
              </button>
            </div>
          </div>

          {/* Right column: 16:9 Campus Quad editorial photograph */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[230px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-xs">
              {!imageFailed ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Students gathering at outdoor club booths across the sunlit campus quad"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="h-full w-full object-cover lg:h-full"
                />
              ) : (
                <div className="flex h-full min-h-[260px] flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-slate-50 to-teal-50 p-8 text-center">
                  <svg
                    viewBox="0 0 120 80"
                    className="mb-3 h-16 w-24 text-blue-700"
                    fill="none"
                    aria-hidden="true"
                  >
                    <rect x="8" y="18" width="104" height="52" rx="6" stroke="currentColor" strokeWidth="2.5" />
                    <path d="M8 32H112" stroke="currentColor" strokeWidth="2.5" />
                    <circle cx="38" cy="50" r="9" fill="#DBEAFE" stroke="currentColor" strokeWidth="2" />
                    <rect x="58" y="42" width="40" height="6" rx="2" fill="#BFDBFE" />
                    <rect x="58" y="54" width="28" height="5" rx="2" fill="#E2E8F0" />
                  </svg>
                  <p className="font-display text-base font-semibold text-slate-800">
                    Central Campus Quad
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Student Union, Engineering Commons & West Lawn
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-width operational summary strip below the hero split */}
        <div className="mt-12 grid grid-cols-2 gap-6 border-t border-slate-200 pt-8 sm:grid-cols-4">
          <div>
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {totalEvents}
            </p>
            <p className="mt-1 text-sm text-slate-600">Campus events listed</p>
          </div>

          <div>
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">5</p>
            <p className="mt-1 text-sm text-slate-600">Interest categories</p>
          </div>

          <div>
            <p className="font-mono text-2xl font-semibold text-blue-700 tabular-nums">
              {savedCount}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              <button
                type="button"
                onClick={onOpenSaved}
                className="underline decoration-slate-300 underline-offset-4 transition-colors hover:text-slate-900 hover:decoration-slate-600 cursor-pointer"
              >
                Saved in this browser
              </button>
            </p>
          </div>

          <div>
            <p className="font-mono text-2xl font-semibold text-teal-700 tabular-nums">
              {rsvpCount}
            </p>
            <p className="mt-1 text-sm text-slate-600">Confirmed RSVPs</p>
          </div>
        </div>
      </div>
    </section>
  );
}
