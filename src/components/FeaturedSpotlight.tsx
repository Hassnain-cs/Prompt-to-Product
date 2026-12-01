import { ArrowRight, Bookmark, Check, Mail, Pencil } from 'lucide-react';
import { CATEGORY_STYLES } from '../data/events';
import type { CampusEvent } from '../types/event';
import { EventArtwork } from './EventArtwork';

interface FeaturedSpotlightProps {
  events: CampusEvent[];
  savedIds: string[];
  rsvpIds: string[];
  onToggleSave: (eventId: string) => void;
  onSelectEvent: (event: CampusEvent) => void;
  onOpenRsvp: (event: CampusEvent) => void;
  onEditEvent: (event: CampusEvent) => void;
}

export function FeaturedSpotlight({
  events,
  savedIds,
  rsvpIds,
  onToggleSave,
  onSelectEvent,
  onOpenRsvp,
  onEditEvent,
}: FeaturedSpotlightProps) {
  if (events.length === 0) return null;

  const [leadEvent, ...secondaryEvents] = events;
  const leadStyle = CATEGORY_STYLES[leadEvent.category];
  const isLeadSaved = savedIds.includes(leadEvent.id);
  const isLeadRsvped = rsvpIds.includes(leadEvent.id);

  return (
    <section id="highlights" className="border-b border-slate-200/90 bg-[#F7F8FA] py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-500">
              Curated This Week
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
              Featured Campus Highlights
            </h2>
          </div>
          <a
            href="#directory"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-blue-700 whitespace-nowrap hover:text-blue-900 hover:underline hover:underline-offset-4"
          >
            <span>Jump to full directory</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </div>

        {/* Asymmetric 2-Column Editorial Spotlight */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-7">
          {/* Primary Lead Feature */}
          <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-[border-color,box-shadow] duration-200 hover:border-slate-300 hover:shadow-md lg:col-span-7">
            <button
              type="button"
              onClick={() => onSelectEvent(leadEvent)}
              aria-label={`View featured event: ${leadEvent.title}`}
              className="aspect-[16/10] w-full overflow-hidden bg-slate-100 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-700 cursor-pointer"
            >
              <EventArtwork
                title={leadEvent.title}
                category={leadEvent.category}
                imageUrl={leadEvent.imageUrl}
                artworkVariant={leadEvent.artworkVariant}
                className="transition-transform duration-300 ease-out group-hover:scale-[1.02]"
              />
            </button>

            <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
              <div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                  <span className={`font-semibold tracking-tight ${leadStyle.textColor}`}>
                    {leadEvent.category}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <time
                    dateTime={leadEvent.dateISO}
                    className="font-mono font-medium text-slate-700 tabular-nums"
                  >
                    {leadEvent.displayDate} · {leadEvent.timeRange}
                  </time>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-slate-500">{leadEvent.building}</span>
                </div>

                <h3 className="mt-3 font-display text-xl font-bold text-slate-900 sm:text-2xl [text-wrap:balance]">
                  <button
                    type="button"
                    onClick={() => onSelectEvent(leadEvent)}
                    className="text-left transition-colors hover:text-blue-700 cursor-pointer"
                  >
                    {leadEvent.title}
                  </button>
                </h3>

                <p className="mt-3 text-sm leading-[1.65] text-slate-600 sm:text-base">
                  {leadEvent.fullDescription}
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs font-medium text-slate-500">{leadEvent.entryNote}</span>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenRsvp(leadEvent)}
                    className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                      isLeadRsvped
                        ? 'border border-teal-700 bg-teal-50 text-teal-800 hover:bg-teal-100'
                        : 'bg-blue-700 text-white hover:bg-blue-800'
                    }`}
                  >
                    {isLeadRsvped ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Registered</span>
                      </>
                    ) : (
                      <>
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>RSVP</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectEvent(leadEvent)}
                    className="inline-flex min-h-[42px] items-center rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 whitespace-nowrap transition-all duration-150 hover:bg-slate-50 active:scale-[0.98] cursor-pointer"
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditEvent(leadEvent)}
                    aria-label={`Edit ${leadEvent.title}`}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 whitespace-nowrap transition-all duration-150 hover:bg-slate-50 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSave(leadEvent.id)}
                    aria-pressed={isLeadSaved}
                    aria-label={isLeadSaved ? `Unsave ${leadEvent.title}` : `Save ${leadEvent.title}`}
                    className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold whitespace-nowrap transition-all duration-150 active:scale-[0.97] cursor-pointer ${
                      isLeadSaved
                        ? 'border-blue-700 bg-blue-50 text-blue-800'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Bookmark
                      className={`h-3.5 w-3.5 ${isLeadSaved ? 'fill-blue-700 text-blue-700' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </div>
          </article>

          {/* Secondary Stacked Highlights */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            {secondaryEvents.slice(0, 2).map((event) => {
              const style = CATEGORY_STYLES[event.category];
              const isSaved = savedIds.includes(event.id);
              const isRsvped = rsvpIds.includes(event.id);

              return (
                <article
                  key={event.id}
                  className="group flex flex-1 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 transition-[border-color,box-shadow] duration-200 hover:border-slate-300 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start gap-4">
                      <button
                        type="button"
                        onClick={() => onSelectEvent(event)}
                        aria-label={`View ${event.title}`}
                        className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 cursor-pointer"
                      >
                        <EventArtwork
                          title={event.title}
                          category={event.category}
                          imageUrl={event.imageUrl}
                          artworkVariant={event.artworkVariant}
                          className="transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                        />
                      </button>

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

                        <h3 className="mt-1.5 font-display text-lg font-bold leading-snug text-slate-900 [text-wrap:balance]">
                          <button
                            type="button"
                            onClick={() => onSelectEvent(event)}
                            className="text-left transition-colors hover:text-blue-700 cursor-pointer"
                          >
                            {event.title}
                          </button>
                        </h3>
                      </div>
                    </div>

                    <p className="mt-3.5 text-sm leading-[1.6] text-slate-600">
                      {event.shortDescription}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                    <span className="truncate text-xs text-slate-500">
                      {event.location} · {event.timeRange}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenRsvp(event)}
                        className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          isRsvped
                            ? 'border border-teal-700 bg-teal-50 text-teal-800'
                            : 'bg-blue-700 text-white hover:bg-blue-800'
                        }`}
                      >
                        {isRsvped ? 'Registered' : 'RSVP'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectEvent(event)}
                        className="min-h-[38px] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 cursor-pointer"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditEvent(event)}
                        aria-label={`Edit ${event.title}`}
                        className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSave(event.id)}
                        aria-pressed={isSaved}
                        aria-label={isSaved ? `Unsave ${event.title}` : `Save ${event.title}`}
                        className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border text-xs font-semibold transition-all duration-150 active:scale-[0.97] cursor-pointer ${
                          isSaved
                            ? 'border-blue-700 bg-blue-50 text-blue-800'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <Bookmark
                          className={`h-3.5 w-3.5 ${isSaved ? 'fill-blue-700 text-blue-700' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
