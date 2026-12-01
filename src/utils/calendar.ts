import type { CampusEvent } from '../types/event';

function formatIcsDate(dateISO: string, timeStr: string): string {
  const [year, month, day] = dateISO.split('-');
  const [hour, minute] = timeStr.trim().split(':');
  return `${year}${month}${day}T${hour.padStart(2, '0')}${minute.padStart(2, '0')}00`;
}

export function downloadEventIcs(event: CampusEvent): void {
  const [startRaw, endRaw] = event.timeRange.split('–').map((s) => s.trim());
  const dtStart = formatIcsDate(event.dateISO, startRaw || '12:00');
  const dtEnd = formatIcsDate(event.dateISO, endRaw || '14:00');

  const escapeText = (value: string) =>
    value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CampusConnect//Student Event Prototype//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${event.id}@campusconnect.prototype`,
    `DTSTAMP:${dtStart}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeText(event.title)}`,
    `DESCRIPTION:${escapeText(`${event.fullDescription}\n\nOrganizer: ${event.organizer} (${event.category})`)}`,
    `LOCATION:${escapeText(`${event.location}, ${event.building}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${event.id}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
