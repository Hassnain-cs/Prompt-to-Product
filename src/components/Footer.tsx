import { CATEGORIES } from '../data/events';
import type { EventCategory } from '../types/event';

interface FooterProps {
  onSelectCategory: (category: EventCategory) => void;
}

export function Footer({ onSelectCategory }: FooterProps) {
  return (
    <footer id="about-prototype" className="border-t border-slate-200 bg-white py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <span className="font-display text-lg font-bold tracking-tight text-slate-900">
              CampusConnect
            </span>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
              CampusConnect is an interactive student discovery prototype featuring fictional sample
              campus events. It does not require user accounts, external databases, or personal
              information, and is not an official college or university event service.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Browse Categories
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              {CATEGORIES.map((category) => (
                <li key={category}>
                  <a
                    href="#directory"
                    onClick={() => onSelectCategory(category)}
                    className="transition-colors hover:text-blue-700 hover:underline hover:underline-offset-4"
                  >
                    {category}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Browser Storage
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Saved favourites are stored solely inside your browser&apos;s{' '}
              <code className="font-mono text-xs text-slate-800">localStorage</code> and stay on
              this device between visits.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>CampusConnect Prototype · Fictional Sample Events Only</p>
          <p>No accounts, tracking, or external servers used</p>
        </div>
      </div>
    </footer>
  );
}
