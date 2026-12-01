import { CATEGORY_STYLES } from '../data/events';
import type { CampusEvent } from '../types/event';

export interface SendRsvpEmailParams {
  accessToken: string;
  senderEmail?: string | null;
  recipientEmail: string;
  attendeeName: string;
  event: CampusEvent;
  confirmationCode: string;
  notes?: string;
}

export interface SendRsvpEmailResult {
  messageId: string;
}

export class GmailSendError extends Error {
  readonly status: number;
  readonly isAuthError: boolean;
  readonly reason?: string;
  readonly actionUrl?: string;

  constructor(
    message: string,
    status: number,
    isAuthError: boolean,
    reason?: string,
    actionUrl?: string
  ) {
    super(message);
    this.name = 'GmailSendError';
    this.status = status;
    this.isAuthError = isAuthError;
    this.reason = reason;
    this.actionUrl = actionUrl;
  }
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function encodeBase64Bytes(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function encodeBase64Utf8(input: string): string {
  return encodeBase64Bytes(new TextEncoder().encode(input));
}

function encodeBase64UrlUtf8(input: string): string {
  return encodeBase64Utf8(input).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function wrapBase64Lines(base64: string): string {
  return base64.replace(/(.{76})/g, '$1\r\n');
}

function buildSafeEventUrl(eventId: string): string {
  if (typeof window === 'undefined') return '';
  try {
    const url = new URL(window.location.origin);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
    url.searchParams.set('event', eventId);
    return url.toString();
  } catch {
    return '';
  }
}

function formatGoogleCalDate(dateISO: string, timeStr: string): string {
  const [year, month, day] = dateISO.split('-');
  const [hour, minute] = timeStr.trim().split(':');
  if (!year || !month || !day || !hour || !minute) return '';
  return `${year}${month}${day}T${hour.padStart(2, '0')}${minute.padStart(2, '0')}00`;
}

function buildGoogleCalendarUrl(event: CampusEvent, eventUrl: string): string {
  const [startRaw, endRaw] = event.timeRange.split(/[–-]/).map((s) => s.trim());
  const dtStart = formatGoogleCalDate(event.dateISO, startRaw || '12:00');
  const dtEnd = formatGoogleCalDate(event.dateISO, endRaw || '14:00');

  const calUrl = new URL('https://calendar.google.com/calendar/render');
  calUrl.searchParams.set('action', 'TEMPLATE');
  calUrl.searchParams.set('text', event.title);
  if (dtStart && dtEnd) {
    calUrl.searchParams.set('dates', `${dtStart}/${dtEnd}`);
  }
  calUrl.searchParams.set(
    'details',
    `${event.fullDescription}\n\nOrganizer: ${event.organizer}${eventUrl ? `\nEvent Link: ${eventUrl}` : ''}`
  );
  calUrl.searchParams.set('location', `${event.location}, ${event.building}`);
  return calUrl.toString();
}

function getDateTileParts(dateISO: string, displayDate: string): { month: string; day: string } {
  const parts = dateISO.split('-').map(Number);
  if (parts.length === 3 && !parts.some(Number.isNaN)) {
    const dt = new Date(parts[0], parts[1] - 1, parts[2]);
    return {
      month: dt.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
      day: String(dt.getDate()).padStart(2, '0'),
    };
  }
  const fallbackParts = displayDate.split(/\s+/);
  return {
    month: (fallbackParts[1] || 'EVT').toUpperCase(),
    day: fallbackParts[2] || '--',
  };
}

interface InlineImageAttachment {
  mimeType: string;
  base64Content: string;
  contentId: string;
}

async function resolveInlineCoverImage(
  imageUrl?: string
): Promise<{ externalSrc?: string; inlineAttachment?: InlineImageAttachment }> {
  if (!imageUrl) return {};

  // Data URL (from uploaded image) -> embed via CID so Gmail displays it reliably
  const dataMatch = imageUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=]+)$/i);
  if (dataMatch) {
    return {
      inlineAttachment: {
        mimeType: dataMatch[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : dataMatch[1].toLowerCase(),
        base64Content: dataMatch[2],
        contentId: 'campusconnect-event-cover',
      },
    };
  }

  // Local app asset -> fetch bytes and embed via CID so Gmail doesn't need auth to load preview host
  if (imageUrl.startsWith('/src/assets/') || imageUrl.startsWith('/assets/')) {
    try {
      const res = await fetch(imageUrl);
      if (res.ok) {
        const buffer = await res.arrayBuffer();
        const contentType = res.headers.get('content-type') || 'image/jpeg';
        return {
          inlineAttachment: {
            mimeType: contentType.split(';')[0].trim(),
            base64Content: encodeBase64Bytes(new Uint8Array(buffer)),
            contentId: 'campusconnect-event-cover',
          },
        };
      }
    } catch {
      return {};
    }
  }

  // Public HTTPS URL -> link directly
  try {
    const parsed = new URL(imageUrl);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return { externalSrc: parsed.toString() };
    }
  } catch {
    return {};
  }

  return {};
}

function buildHtmlConfirmationEmail({
  event,
  attendeeName,
  recipientEmail,
  confirmationCode,
  notes,
  eventUrl,
  googleCalendarUrl,
  coverImageSrc,
}: {
  event: CampusEvent;
  attendeeName: string;
  recipientEmail: string;
  confirmationCode: string;
  notes?: string;
  eventUrl: string;
  googleCalendarUrl: string;
  coverImageSrc?: string;
}): string {
  const categoryStyle = CATEGORY_STYLES[event.category];
  const accentColor = categoryStyle.strokeColor;
  const gradientBg = `linear-gradient(135deg, ${categoryStyle.gradientFrom} 0%, ${categoryStyle.gradientTo} 100%)`;
  const dateParts = getDateTileParts(event.dateISO, event.displayDate);

  const safeTitle = escapeHtml(event.title);
  const safeCategory = escapeHtml(event.category);
  const safeDate = escapeHtml(event.displayDate);
  const safeDateIso = escapeHtml(event.dateISO);
  const safeTime = escapeHtml(event.timeRange);
  const safeLocation = escapeHtml(event.location);
  const safeBuilding = escapeHtml(event.building);
  const safeOrganizer = escapeHtml(event.organizer);
  const safeEntryNote = escapeHtml(event.entryNote);
  const safeDesc = escapeHtml(event.fullDescription);
  const safeName = escapeHtml(attendeeName);
  const safeRecipient = escapeHtml(recipientEmail);
  const safeCode = escapeHtml(confirmationCode);
  const safeNotes = notes && notes.trim() ? escapeHtml(notes.trim()) : '';

  const highlightsHtml = event.highlights
    .map(
      (item) => `
      <tr>
        <td style="padding: 4px 10px 4px 0; vertical-align: top; color: ${accentColor}; font-size: 14px; line-height: 1.5;">&#9679;</td>
        <td style="padding: 4px 0; color: #334155; font-size: 14px; line-height: 1.5;">${escapeHtml(item)}</td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>RSVP Confirmed — ${safeTitle}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0f172a;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f1f5f9; padding: 28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 600px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
          <!-- Official Header Masthead -->
          <tr>
            <td style="background-color: #0f172a; padding: 20px 28px; border-bottom: 4px solid ${accentColor};">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="color: #ffffff; font-size: 19px; font-weight: 800; letter-spacing: -0.02em;">
                    CampusConnect
                  </td>
                  <td align="right" style="color: #cbd5e1; font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase;">
                    Official Event Pass
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Visual Event Cover -->
          ${
            coverImageSrc
              ? `<tr>
            <td style="background-color: #e2e8f0; line-height: 0;">
              <img src="${escapeHtml(coverImageSrc)}" alt="${safeTitle}" width="600" style="display: block; width: 100%; max-height: 260px; object-fit: cover; border: 0;" />
            </td>
          </tr>`
              : `<tr>
            <td style="background: ${gradientBg}; padding: 28px; border-bottom: 1px solid #e2e8f0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="vertical-align: middle;">
                    <span style="display: inline-block; font-size: 12px; font-weight: 700; color: ${accentColor}; letter-spacing: 0.04em; text-transform: uppercase;">
                      ${safeCategory}
                    </span>
                    <div style="margin-top: 6px; font-size: 22px; font-weight: 800; color: #0f172a; line-height: 1.25;">
                      ${safeTitle}
                    </div>
                  </td>
                  <td align="right" style="vertical-align: middle; padding-left: 16px;">
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; text-align: center; min-width: 64px;">
                      <tr>
                        <td style="background-color: ${accentColor}; color: #ffffff; font-size: 10px; font-weight: 700; padding: 4px 10px; border-radius: 9px 9px 0 0; letter-spacing: 0.08em;">
                          ${escapeHtml(dateParts.month)}
                        </td>
                      </tr>
                      <tr>
                        <td style="color: #0f172a; font-size: 20px; font-weight: 800; padding: 6px 10px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;">
                          ${escapeHtml(dateParts.day)}
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>`
          }

          <!-- Confirmation Status Bar -->
          <tr>
            <td style="padding: 26px 28px 18px 28px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f0fdfa; border: 1px solid #99f6e4; border-radius: 12px; padding: 14px 16px;">
                <tr>
                  <td>
                    <div style="font-size: 12px; font-weight: 700; color: #0f766e; text-transform: uppercase; letter-spacing: 0.05em;">
                      &#10003; Registration Confirmed
                    </div>
                    <div style="margin-top: 4px; font-size: 15px; color: #134e4a; line-height: 1.45;">
                      Hi <strong>${safeName}</strong>, your seat is reserved. Keep this confirmation pass for check-in.
                    </div>
                  </td>
                  <td align="right" style="vertical-align: middle; padding-left: 12px;">
                    <div style="font-size: 10px; font-weight: 600; color: #0f766e; text-transform: uppercase; letter-spacing: 0.06em;">
                      Pass Code
                    </div>
                    <div style="margin-top: 2px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 15px; font-weight: 700; color: #0f172a;">
                      ${safeCode}
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Event Headline & Description -->
          <tr>
            <td style="padding: 4px 28px 20px 28px;">
              <div style="font-size: 12px; font-weight: 700; color: ${accentColor};">
                ${safeCategory} &middot; ${safeDate}
              </div>
              <h1 style="margin: 6px 0 10px 0; font-size: 24px; font-weight: 800; line-height: 1.25; color: #0f172a; letter-spacing: -0.02em;">
                ${safeTitle}
              </h1>
              <p style="margin: 0; font-size: 15px; line-height: 1.6; color: #475569;">
                ${safeDesc}
              </p>
            </td>
          </tr>

          <!-- Structured Event Logistics Grid -->
          <tr>
            <td style="padding: 0 28px 22px 28px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border: 1px solid #e2e8f0; border-radius: 12px; background-color: #f8fafc;">
                <tr>
                  <td width="50%" style="padding: 14px 16px; border-bottom: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0; vertical-align: top;">
                    <div style="font-size: 11px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em;">Date &amp; Time</div>
                    <div style="margin-top: 4px; font-size: 14px; font-weight: 700; color: #0f172a;">${safeDate}</div>
                    <div style="margin-top: 2px; font-size: 13px; color: #334155; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;">${safeTime}</div>
                  </td>
                  <td width="50%" style="padding: 14px 16px; border-bottom: 1px solid #e2e8f0; vertical-align: top;">
                    <div style="font-size: 11px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em;">Location</div>
                    <div style="margin-top: 4px; font-size: 14px; font-weight: 700; color: #0f172a;">${safeLocation}</div>
                    <div style="margin-top: 2px; font-size: 13px; color: #334155;">${safeBuilding}</div>
                  </td>
                </tr>
                <tr>
                  <td width="50%" style="padding: 14px 16px; border-right: 1px solid #e2e8f0; vertical-align: top;">
                    <div style="font-size: 11px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em;">Hosted By</div>
                    <div style="margin-top: 4px; font-size: 14px; font-weight: 700; color: #0f172a;">${safeOrganizer}</div>
                    <div style="margin-top: 2px; font-size: 12px; color: #475569;">${safeEntryNote}</div>
                  </td>
                  <td width="50%" style="padding: 14px 16px; vertical-align: top;">
                    <div style="font-size: 11px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em;">Attendee</div>
                    <div style="margin-top: 4px; font-size: 14px; font-weight: 700; color: #0f172a;">${safeName}</div>
                    <div style="margin-top: 2px; font-size: 12px; color: #475569; word-break: break-all;">${safeRecipient}</div>
                  </td>
                </tr>
                ${
                  safeNotes
                    ? `<tr>
                  <td colspan="2" style="padding: 12px 16px; border-top: 1px solid #e2e8f0; background-color: #ffffff; border-radius: 0 0 11px 11px;">
                    <div style="font-size: 11px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em;">Attendee Note</div>
                    <div style="margin-top: 3px; font-size: 13px; color: #334155;">${safeNotes}</div>
                  </td>
                </tr>`
                    : ''
                }
              </table>
            </td>
          </tr>

          <!-- Highlights -->
          ${
            event.highlights.length > 0
              ? `<tr>
            <td style="padding: 0 28px 22px 28px;">
              <div style="font-size: 13px; font-weight: 700; color: #0f172a; margin-bottom: 6px;">What to Expect</div>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                ${highlightsHtml}
              </table>
            </td>
          </tr>`
              : ''
          }

          <!-- Action Links -->
          <tr>
            <td style="padding: 4px 28px 28px 28px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  ${
                    eventUrl
                      ? `<td style="padding-right: 10px; padding-bottom: 8px;">
                    <a href="${escapeHtml(eventUrl)}" target="_blank" rel="noopener noreferrer" style="display: inline-block; background-color: #1d4ed8; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 700; padding: 12px 20px; border-radius: 10px;">
                      View Event on CampusConnect
                    </a>
                  </td>`
                      : ''
                  }
                  <td style="padding-bottom: 8px;">
                    <a href="${escapeHtml(googleCalendarUrl)}" target="_blank" rel="noopener noreferrer" style="display: inline-block; background-color: #ffffff; color: #0f172a; text-decoration: none; font-size: 14px; font-weight: 600; padding: 11px 18px; border-radius: 10px; border: 1px solid #cbd5e1;">
                      Add to Google Calendar
                    </a>
                  </td>
                </tr>
              </table>
              ${
                eventUrl
                  ? `<div style="margin-top: 10px; font-size: 12px; color: #64748b; word-break: break-all;">
                Direct event link: <a href="${escapeHtml(eventUrl)}" style="color: #1d4ed8; text-decoration: underline;">${escapeHtml(eventUrl)}</a>
              </div>`
                  : ''
              }
            </td>
          </tr>

          <!-- Official Footer -->
          <tr>
            <td style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 18px 28px; font-size: 12px; line-height: 1.5; color: #64748b;">
              <strong style="color: #334155;">CampusConnect Student Events</strong> &middot; Reference <span style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: #334155;">${safeCode}</span><br />
              Scheduled for ${safeDate} (${safeDateIso}) &middot; Sent with your permission via Gmail.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export async function sendRsvpConfirmationEmail({
  accessToken,
  senderEmail,
  recipientEmail,
  attendeeName,
  event,
  confirmationCode,
  notes,
}: SendRsvpEmailParams): Promise<SendRsvpEmailResult> {
  const cleanRecipient = sanitizeHeaderValue(recipientEmail);
  if (!isValidEmail(cleanRecipient)) {
    throw new GmailSendError(
      'Please enter a valid email address for the confirmation email.',
      400,
      false
    );
  }

  const cleanName = sanitizeHeaderValue(attendeeName) || 'Student';
  const cleanSubject = sanitizeHeaderValue(
    `RSVP Confirmed: ${event.title} (${event.displayDate}) · ${confirmationCode}`
  );

  const eventUrl = buildSafeEventUrl(event.id);
  const googleCalendarUrl = buildGoogleCalendarUrl(event, eventUrl);
  const { externalSrc, inlineAttachment } = await resolveInlineCoverImage(event.imageUrl);
  const coverImageSrc = inlineAttachment ? `cid:${inlineAttachment.contentId}` : externalSrc;

  const plainTextLines = [
    `CAMPUSCONNECT — OFFICIAL RSVP CONFIRMATION`,
    `==================================================`,
    `Hi ${cleanName},`,
    '',
    `Your registration for "${event.title}" is confirmed!`,
    `Confirmation Pass Code: ${confirmationCode}`,
    '',
    'EVENT DETAILS',
    `Category: ${event.category}`,
    `Date: ${event.displayDate} (${event.dateISO})`,
    `Time: ${event.timeRange}`,
    `Location: ${event.location}, ${event.building}`,
    `Hosted By: ${event.organizer}`,
    `Access: ${event.entryNote}`,
  ];

  if (notes && notes.trim().length > 0) {
    plainTextLines.push(`Your Note: ${notes.trim()}`);
  }

  if (event.highlights.length > 0) {
    plainTextLines.push('', 'WHAT TO EXPECT');
    for (const h of event.highlights) {
      plainTextLines.push(`- ${h}`);
    }
  }

  plainTextLines.push('');
  if (eventUrl) {
    plainTextLines.push(`View Event on CampusConnect: ${eventUrl}`);
  }
  plainTextLines.push(`Add to Google Calendar: ${googleCalendarUrl}`);
  plainTextLines.push('', '— CampusConnect Student Events');

  const plainTextBody = plainTextLines.join('\r\n');
  const htmlBody = buildHtmlConfirmationEmail({
    event,
    attendeeName: cleanName,
    recipientEmail: cleanRecipient,
    confirmationCode,
    notes,
    eventUrl,
    googleCalendarUrl,
    coverImageSrc,
  });

  const altBoundary = `cc_alt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const relBoundary = `cc_rel_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  const topHeaders = [
    ...(senderEmail && isValidEmail(senderEmail)
      ? [`From: ${sanitizeHeaderValue(senderEmail)}`]
      : []),
    `To: ${cleanRecipient}`,
    `Subject: =?UTF-8?B?${encodeBase64Utf8(cleanSubject)}?=`,
    'MIME-Version: 1.0',
  ];

  const alternativePart = [
    `Content-Type: multipart/alternative; boundary="${altBoundary}"`,
    '',
    `--${altBoundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    wrapBase64Lines(encodeBase64Utf8(plainTextBody)),
    '',
    `--${altBoundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    wrapBase64Lines(encodeBase64Utf8(htmlBody)),
    '',
    `--${altBoundary}--`,
  ].join('\r\n');

  let rawMime: string;
  if (inlineAttachment) {
    rawMime = [
      ...topHeaders,
      `Content-Type: multipart/related; boundary="${relBoundary}"`,
      '',
      `--${relBoundary}`,
      alternativePart,
      '',
      `--${relBoundary}`,
      `Content-Type: ${inlineAttachment.mimeType}; name="event-cover"`,
      'Content-Transfer-Encoding: base64',
      `Content-ID: <${inlineAttachment.contentId}>`,
      'Content-Disposition: inline; filename="event-cover"',
      '',
      wrapBase64Lines(inlineAttachment.base64Content),
      '',
      `--${relBoundary}--`,
    ].join('\r\n');
  } else {
    rawMime = [...topHeaders, alternativePart].join('\r\n');
  }

  const response = await fetch(
    'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        raw: encodeBase64UrlUtf8(rawMime),
      }),
    }
  );

  if (!response.ok) {
    let errorMessage = `Gmail request failed (${response.status}).`;
    let reason: string | undefined;

    try {
      const payload = (await response.json()) as {
        error?: {
          message?: string;
          status?: string;
          errors?: Array<{ reason?: string; message?: string }>;
          details?: Array<{ reason?: string }>;
        };
      };
      if (payload.error?.message) {
        errorMessage = payload.error.message;
      }
      reason =
        payload.error?.errors?.[0]?.reason ||
        payload.error?.details?.[0]?.reason ||
        payload.error?.status;
    } catch {
      // Keep default message
    }

    const isTokenOrScopeError =
      response.status === 401 ||
      reason === 'insufficientPermissions' ||
      reason === 'ACCESS_TOKEN_SCOPE_INSUFFICIENT' ||
      (reason === 'PERMISSION_DENIED' && errorMessage.toLowerCase().includes('scope'));

    if (response.status === 401) {
      throw new GmailSendError(
        `Your Google session expired (${errorMessage}). Please sign in with Google again.`,
        response.status,
        true,
        reason
      );
    }

    if (isTokenOrScopeError) {
      throw new GmailSendError(
        `Gmail send permission is missing (${errorMessage}). Please sign in with Google again and allow sending email.`,
        response.status,
        true,
        reason
      );
    }

    if (
      reason === 'accessNotConfigured' ||
      errorMessage.toLowerCase().includes('has not been used in project')
    ) {
      const urlMatch = errorMessage.match(
        /https:\/\/console\.(?:developers|cloud)\.google\.com\/[^\s)]+/
      );
      const actionUrl = urlMatch?.[0];
      throw new GmailSendError(
        'The Gmail API is not enabled on this Google Cloud project yet. Enable it in Google Cloud Console, wait a moment, and try sending again.',
        response.status,
        false,
        reason,
        actionUrl
      );
    }

    throw new GmailSendError(errorMessage, response.status, false, reason);
  }

  const data = (await response.json()) as { id?: string };
  return {
    messageId: data.id || confirmationCode,
  };
}
