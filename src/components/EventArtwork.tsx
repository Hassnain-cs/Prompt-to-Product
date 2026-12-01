import { useEffect, useState } from 'react';
import { CATEGORY_STYLES } from '../data/events';
import type { ArtworkVariant, EventCategory } from '../types/event';

interface EventArtworkProps {
  title: string;
  category: EventCategory;
  imageUrl?: string;
  artworkVariant: ArtworkVariant;
  className?: string;
}

function GeometricPoster({
  category,
  artworkVariant,
}: {
  category: EventCategory;
  artworkVariant: ArtworkVariant;
}) {
  const style = CATEGORY_STYLES[category];

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${style.gradientFrom} 0%, ${style.gradientTo} 100%)`,
      }}
      aria-hidden="true"
    >
      {artworkVariant === 'circuit-grid' && (
        <svg viewBox="0 0 320 240" className="h-full w-full" fill="none">
          <defs>
            <pattern id="tech-grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" stroke={style.strokeColor} strokeOpacity="0.12" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="320" height="240" fill="url(#tech-grid)" />
          <path
            d="M40 168H116L144 120H208L236 72H280"
            stroke={style.strokeColor}
            strokeOpacity="0.45"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M40 96H92L120 144H248"
            stroke={style.strokeColor}
            strokeOpacity="0.25"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="144" cy="120" r="8" fill="#FFFFFF" stroke={style.strokeColor} strokeWidth="3" />
          <circle cx="208" cy="120" r="8" fill="#FFFFFF" stroke={style.strokeColor} strokeWidth="3" />
          <circle cx="120" cy="144" r="6" fill={style.strokeColor} fillOpacity="0.8" />
          <rect x="224" y="132" width="52" height="44" rx="6" fill="#FFFFFF" fillOpacity="0.75" stroke={style.strokeColor} strokeOpacity="0.4" strokeWidth="2" />
        </svg>
      )}

      {artworkVariant === 'orbit-nodes' && (
        <svg viewBox="0 0 320 240" className="h-full w-full" fill="none">
          <circle cx="160" cy="120" r="88" stroke={style.strokeColor} strokeOpacity="0.18" strokeWidth="1.5" strokeDasharray="6 6" />
          <circle cx="160" cy="120" r="54" stroke={style.strokeColor} strokeOpacity="0.28" strokeWidth="2" />
          <line x1="92" y1="86" x2="160" y2="120" stroke={style.strokeColor} strokeOpacity="0.35" strokeWidth="2" />
          <line x1="234" y1="94" x2="160" y2="120" stroke={style.strokeColor} strokeOpacity="0.35" strokeWidth="2" />
          <line x1="126" y1="186" x2="160" y2="120" stroke={style.strokeColor} strokeOpacity="0.35" strokeWidth="2" />
          <circle cx="160" cy="120" r="14" fill={style.strokeColor} fillOpacity="0.9" />
          <circle cx="92" cy="86" r="11" fill="#FFFFFF" stroke={style.strokeColor} strokeWidth="2.5" />
          <circle cx="234" cy="94" r="11" fill="#FFFFFF" stroke={style.strokeColor} strokeWidth="2.5" />
          <circle cx="126" cy="186" r="10" fill="#FFFFFF" stroke={style.strokeColor} strokeWidth="2.5" />
          <circle cx="222" cy="166" r="7" fill={style.strokeColor} fillOpacity="0.45" />
        </svg>
      )}

      {artworkVariant === 'studio-layers' && (
        <svg viewBox="0 0 320 240" className="h-full w-full" fill="none">
          <rect x="44" y="44" width="132" height="96" rx="8" fill="#FFFFFF" fillOpacity="0.7" stroke={style.strokeColor} strokeOpacity="0.35" strokeWidth="2" />
          <rect x="92" y="72" width="144" height="104" rx="8" fill="#FFFFFF" fillOpacity="0.85" stroke={style.strokeColor} strokeOpacity="0.55" strokeWidth="2" />
          <rect x="148" y="102" width="128" height="94" rx="8" fill="#FFFFFF" stroke={style.strokeColor} strokeWidth="2.5" />
          <path d="M168 128H254M168 148H236M168 168H212" stroke={style.strokeColor} strokeOpacity="0.4" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )}

      {artworkVariant === 'prism-blocks' && (
        <svg viewBox="0 0 320 240" className="h-full w-full" fill="none">
          <rect x="52" y="48" width="96" height="144" rx="4" fill="#FFFFFF" fillOpacity="0.8" stroke={style.strokeColor} strokeWidth="2" />
          <rect x="132" y="64" width="96" height="128" rx="4" fill={style.strokeColor} fillOpacity="0.16" stroke={style.strokeColor} strokeWidth="2" />
          <circle cx="212" cy="112" r="44" fill="#FFFFFF" fillOpacity="0.85" stroke={style.strokeColor} strokeWidth="2.5" />
          <path d="M72 82H128M72 104H116M72 126H128" stroke={style.strokeColor} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}

      {artworkVariant === 'festival-waves' && (
        <svg viewBox="0 0 320 240" className="h-full w-full" fill="none">
          <path
            d="M0 156C48 126 92 182 148 148C204 114 252 168 320 132V240H0V156Z"
            fill={style.strokeColor}
            fillOpacity="0.14"
          />
          <path
            d="M0 178C64 146 116 196 176 164C236 132 278 176 320 154"
            stroke={style.strokeColor}
            strokeOpacity="0.55"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="84" cy="76" r="18" fill="#FFFFFF" fillOpacity="0.85" stroke={style.strokeColor} strokeWidth="2" />
          <circle cx="160" cy="64" r="10" fill={style.strokeColor} fillOpacity="0.7" />
          <circle cx="232" cy="84" r="14" fill="#FFFFFF" fillOpacity="0.85" stroke={style.strokeColor} strokeWidth="2" />
        </svg>
      )}

      {artworkVariant === 'career-steps' && (
        <svg viewBox="0 0 320 240" className="h-full w-full" fill="none">
          <rect x="52" y="148" width="48" height="44" rx="4" fill="#FFFFFF" fillOpacity="0.8" stroke={style.strokeColor} strokeOpacity="0.45" strokeWidth="2" />
          <rect x="112" y="114" width="48" height="78" rx="4" fill="#FFFFFF" fillOpacity="0.85" stroke={style.strokeColor} strokeOpacity="0.6" strokeWidth="2" />
          <rect x="172" y="80" width="48" height="112" rx="4" fill="#FFFFFF" stroke={style.strokeColor} strokeOpacity="0.8" strokeWidth="2" />
          <rect x="232" y="48" width="48" height="144" rx="4" fill={style.strokeColor} fillOpacity="0.18" stroke={style.strokeColor} strokeWidth="2.5" />
          <path d="M52 132L136 92L196 62L256 34" stroke={style.strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 5" />
        </svg>
      )}

      {artworkVariant === 'compass-arcs' && (
        <svg viewBox="0 0 320 240" className="h-full w-full" fill="none">
          <circle cx="160" cy="120" r="82" stroke={style.strokeColor} strokeOpacity="0.22" strokeWidth="2" />
          <circle cx="160" cy="120" r="52" stroke={style.strokeColor} strokeOpacity="0.38" strokeWidth="2" />
          <path d="M160 28V212M68 120H252" stroke={style.strokeColor} strokeOpacity="0.22" strokeWidth="1.5" />
          <polygon points="160,64 176,120 160,176 144,120" fill="#FFFFFF" fillOpacity="0.9" stroke={style.strokeColor} strokeWidth="2.5" />
          <circle cx="160" cy="120" r="6" fill={style.strokeColor} />
        </svg>
      )}
    </div>
  );
}

export function EventArtwork({
  title,
  category,
  imageUrl,
  artworkVariant,
  className = '',
}: EventArtworkProps) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  if (imageUrl && !imageFailed) {
    return (
      <img
        src={imageUrl}
        alt={`${title} — ${category}`}
        referrerPolicy="no-referrer"
        onError={() => setImageFailed(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return <GeometricPoster category={category} artworkVariant={artworkVariant} />;
}
