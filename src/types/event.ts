export type EventCategory =
  | 'Technology'
  | 'Networking'
  | 'Workshops'
  | 'Social Events'
  | 'Career Development';

export type ArtworkVariant =
  | 'circuit-grid'
  | 'orbit-nodes'
  | 'studio-layers'
  | 'festival-waves'
  | 'career-steps'
  | 'prism-blocks'
  | 'compass-arcs';

export interface CampusEvent {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  dateISO: string;
  displayDate: string;
  timeRange: string;
  location: string;
  building: string;
  category: EventCategory;
  organizer: string;
  entryNote: string;
  imageUrl?: string;
  artworkVariant: ArtworkVariant;
  featured: boolean;
  highlights: string[];
  isCustom?: boolean;
  isEdited?: boolean;
}

export interface CategoryStyle {
  label: EventCategory;
  textColor: string;
  accentBg: string;
  accentBorder: string;
  activeTabBg: string;
  activeTabText: string;
  gradientFrom: string;
  gradientTo: string;
  strokeColor: string;
}

export interface RsvpRecord {
  eventId: string;
  attendeeName: string;
  email: string;
  notes?: string;
  confirmedAt: string;
  confirmationCode: string;
  emailSent: boolean;
  gmailMessageId?: string;
}
