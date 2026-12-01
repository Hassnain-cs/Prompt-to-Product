import { Bookmark, RotateCcw, Search, X } from 'lucide-react';
import type { RefObject } from 'react';
import { CATEGORIES, CATEGORY_STYLES } from '../data/events';
import type { EventCategory } from '../types/event';

export type FilterOption = 'All' | EventCategory;
export type SortOption = 'date' | 'title';

interface FilterToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  selectedCategory: FilterOption;
  onSelectCategory: (category: FilterOption) => void;
  showSavedOnly: boolean;
  onToggleSavedOnly: () => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  categoryCounts: Record<FilterOption, number>;
  savedCount: number;
  visibleCount: number;
  totalCount: number;
  onResetFilters: () => void;
}

export function FilterToolbar({
  searchQuery,
  onSearchChange,
  searchInputRef,
  selectedCategory,
  onSelectCategory,
  showSavedOnly,
  onToggleSavedOnly,
  sortBy,
  onSortChange,
  categoryCounts,
  savedCount,
  visibleCount,
  totalCount,
  onResetFilters,
}: FilterToolbarProps) {
  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedCategory !== 'All' || showSavedOnly;

  return (
    <div id="categories" className="space-y-4">
      {/* Search + Sort + Saved Filter Row */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-xl">
          <label htmlFor="campus-event-search" className="sr-only">
            Search campus events by title, description, location, or club
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            id="campus-event-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search events, buildings, clubs, or topics..."
            className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-white pr-11 pl-10 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs transition-colors focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
              className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-start">
          <button
            type="button"
            onClick={onToggleSavedOnly}
            aria-pressed={showSavedOnly}
            className={`inline-flex min-h-[46px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer ${
              showSavedOnly
                ? 'border-blue-700 bg-blue-50 text-blue-800 shadow-2xs'
                : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:text-slate-900'
            }`}
          >
            <Bookmark
              className={`h-4 w-4 shrink-0 ${showSavedOnly ? 'fill-blue-700 text-blue-700' : ''}`}
              aria-hidden="true"
            />
            <span>Saved Only</span>
            <span className="font-mono text-xs tabular-nums text-slate-500">({savedCount})</span>
          </button>

          <div className="flex items-center gap-2">
            <label htmlFor="event-sort" className="text-xs font-medium text-slate-600 whitespace-nowrap">
              Sort by
            </label>
            <select
              id="event-sort"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="min-h-[46px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 transition-colors hover:border-slate-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 focus:outline-none cursor-pointer"
            >
              <option value="date">Upcoming Date</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Filter Buttons: Horizontal swipe rail on mobile, clean wrap on desktop */}
      <div
        role="group"
        aria-label="Filter events by category"
        className="no-scrollbar flex items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-200 bg-slate-100/90 p-1.5 sm:flex-wrap"
      >
        <button
          type="button"
          onClick={() => onSelectCategory('All')}
          aria-pressed={selectedCategory === 'All'}
          className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer ${
            selectedCategory === 'All'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-700 hover:bg-white/80 hover:text-slate-900'
          }`}
        >
          <span>All Events</span>
          <span
            className={`font-mono text-xs tabular-nums ${
              selectedCategory === 'All' ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            {categoryCounts.All}
          </span>
        </button>

        {CATEGORIES.map((category) => {
          const isActive = selectedCategory === category;
          const style = CATEGORY_STYLES[category];

          return (
            <button
              key={category}
              type="button"
              onClick={() => onSelectCategory(category)}
              aria-pressed={isActive}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer ${
                isActive
                  ? `${style.activeTabBg} ${style.activeTabText} shadow-xs`
                  : 'text-slate-700 hover:bg-white/85 hover:text-slate-900'
              }`}
            >
              <span>{category}</span>
              <span
                className={`font-mono text-xs tabular-nums ${
                  isActive ? 'text-white/85' : 'text-slate-500'
                }`}
              >
                {categoryCounts[category]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Results count & reset row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-sm text-slate-600">
        <p>
          Showing{' '}
          <span className="font-mono font-semibold text-slate-900 tabular-nums">
            {visibleCount}
          </span>{' '}
          of{' '}
          <span className="font-mono font-semibold text-slate-900 tabular-nums">
            {totalCount}
          </span>{' '}
          campus events
          {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
          {showSavedOnly ? ' · Saved favourites only' : ''}
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-semibold text-blue-700 whitespace-nowrap hover:text-blue-900 hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Reset filters</span>
          </button>
        )}
      </div>
    </div>
  );
}
