import { Bookmark, Check, Mail, MapPin, Pencil } from 'lucide-react';
import { motion } from 'motion/react';
import { CATEGORY_STYLES } from '../data/events';
import type { CampusEvent } from '../types/event';
import { EventArtwork } from './EventArtwork';

interface EventCardProps {
  event: CampusEvent;
  isSaved: boolean;
  isRsvped: boolean;
  onToggleSave: (eventId: string) => void;
  onSelectEvent: (event: CampusEvent) => void;
  onOpenRsvp: (event: CampusEvent) => void;
  onEditEvent: (event: CampusEvent) => void;
}

export function EventCard({
  event,
  isSaved,
  isRsvped,
  onToggleSave,
  onSelectEvent,
  onOpenRsvp,
  onEditEvent,
}: EventCardProps) {
  const categoryStyle = CATEGORY_STYLES[event.category];

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
    >
      {/* 4:3 Visual Cover */}
      <button
        type="button"
        onClick={() => onSelectEvent(event)}
        aria-label={`View details for ${event.title}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-700 cursor-pointer"
      >
        <EventArtwork
          title={event.title}
          category={event.category}
          imageUrl={event.imageUrl}
          artworkVariant={event.artworkVariant}
          className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-slate-950/15 to-transparent"
          aria-hidden="true"
        />
      </button>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {/* Unboxed Category Kicker & Date Metadata (Zero-Pill Rule) */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span className={`font-semibold tracking-tight ${categoryStyle.textColor}`}>
            {event.category}
          </span>
          <span className="text-slate-300" aria-hidden="true">
            ·
          </span>
          <time
            dateTime={event.dateISO}
            className="font-mono font-medium text-slate-700 tabular-nums"
          >
            {event.displayDate}
          </time>
          <span className="text-slate-300" aria-hidden="true">
            ·
          </span>
          <span className="font-mono text-slate-500 tabular-nums">{event.timeRange}</span>
          {(event.isCustom || event.isEdited) && (
            <>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="font-medium text-slate-500">
                {event.isCustom ? 'Added' : 'Edited'}
              </span>
            </>
          )}
        </div>

        <h3 className="mt-2.5 font-display text-[19px] font-bold leading-[1.3] text-slate-900 [text-wrap:balance]">
          <button
            type="button"
            onClick={() => onSelectEvent(event)}
            className="text-left transition-colors duration-150 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer"
          >
            {event.title}
          </button>
        </h3>

        <p className="mt-2.5 flex-1 text-sm leading-[1.6] text-slate-600">
          {event.shortDescription}
        </p>

        {/* Location & Organizer */}
        <div className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <div className="min-w-0">
            <p className="truncate font-medium text-slate-800">{event.location}</p>
            <p className="mt-0.5 truncate text-slate-500">
              {event.building} <span aria-hidden="true">·</span> {event.organizer}
            </p>
          </div>
        </div>

        {/* Actions Footer */}
        <div className="mt-4 flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => onOpenRsvp(event)}
            className={`inline-flex min-h-[44px] sm:min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-all duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer ${
              isRsvped
                ? 'border border-teal-700 bg-teal-50 text-teal-800 hover:bg-teal-100'
                : 'bg-blue-700 text-white hover:bg-blue-800'
            }`}
          >
            {isRsvped ? (
              <>
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Registered</span>
              </>
            ) : (
              <>
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>RSVP</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectEvent(event)}
            className="inline-flex min-h-[44px] sm:min-h-[40px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 whitespace-nowrap transition-all duration-150 hover:border-slate-300 hover:bg-slate-100 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer"
          >
            Details
          </button>

          <button
            type="button"
            onClick={() => onEditEvent(event)}
            aria-label={`Edit ${event.title}`}
            title="Edit event"
            className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] items-center justify-center rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 transition-all duration-150 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(event.id)}
            aria-pressed={isSaved}
            aria-label={
              isSaved ? `Remove ${event.title} from favourites` : `Save ${event.title} to favourites`
            }
            title={isSaved ? 'Saved to favourites' : 'Save to favourites'}
            className={`inline-flex min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] items-center justify-center rounded-xl border px-2.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer ${
              isSaved
                ? 'border-blue-700 bg-blue-50 text-blue-800 hover:bg-blue-100'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <motion.span
              key={isSaved ? 'saved' : 'unsaved'}
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex"
            >
              <Bookmark
                className={`h-3.5 w-3.5 shrink-0 ${
                  isSaved ? 'fill-blue-700 text-blue-700' : ''
                }`}
                aria-hidden="true"
              />
            </motion.span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}
