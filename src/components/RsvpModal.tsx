import type { User } from 'firebase/auth';
import { CalendarPlus, CheckCircle2, ExternalLink, Mail, Send, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { CATEGORY_STYLES } from '../data/events';
import { GmailSendError, isValidEmail, sendRsvpConfirmationEmail } from '../services/gmailService';
import type { CampusEvent, RsvpRecord } from '../types/event';
import { downloadEventIcs } from '../utils/calendar';
import { GoogleSignInButton } from './GoogleSignInButton';

interface RsvpModalProps {
  event: CampusEvent | null;
  existingRsvp: RsvpRecord | null;
  googleUser: User | null;
  hasGmailToken: boolean;
  onGetAccessToken: () => string | null;
  onGoogleSignIn: () => Promise<{ user: User; accessToken: string } | null>;
  onGoogleSignOut: () => Promise<void>;
  onAuthInvalidated: () => void;
  onRsvpConfirmed: (record: RsvpRecord) => void;
  onCancelRsvp: (eventId: string) => void;
  onClose: () => void;
}

function createConfirmationCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `CC-${suffix}`;
}

export function RsvpModal({
  event,
  existingRsvp,
  googleUser,
  hasGmailToken,
  onGetAccessToken,
  onGoogleSignIn,
  onGoogleSignOut,
  onAuthInvalidated,
  onRsvpConfirmed,
  onCancelRsvp,
  onClose,
}: RsvpModalProps) {
  const [attendeeName, setAttendeeName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [isConfirmStep, setIsConfirmStep] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorActionUrl, setErrorActionUrl] = useState<string | null>(null);
  const [confirmCancelRsvp, setConfirmCancelRsvp] = useState(false);

  useEffect(() => {
    if (!event) return;
    setAttendeeName((prev) => prev || googleUser?.displayName || '');
    setRecipientEmail((prev) => prev || googleUser?.email || '');
  }, [event?.id, googleUser?.displayName, googleUser?.email]);

  useEffect(() => {
    if (!event) return;
    setAttendeeName(googleUser?.displayName || '');
    setRecipientEmail(googleUser?.email || '');
    setNotes('');
    setIsConfirmStep(false);
    setErrorMsg(null);
    setErrorActionUrl(null);
    setConfirmCancelRsvp(false);
  }, [event?.id]);

  useEffect(() => {
    if (!event) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [event, onClose]);

  const handleConnectGoogle = async () => {
    setErrorMsg(null);
    setErrorActionUrl(null);
    setIsSigningIn(true);
    try {
      const result = await onGoogleSignIn();
      if (result) {
        if (!attendeeName.trim() && result.user.displayName) {
          setAttendeeName(result.user.displayName);
        }
        if (result.user.email) {
          setRecipientEmail((prev) => prev.trim() || result.user.email || '');
        }
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to complete Google Sign-In.';
      setErrorMsg(message);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleProceedToConfirm = () => {
    setErrorMsg(null);
    setErrorActionUrl(null);
    if (!attendeeName.trim()) {
      setErrorMsg('Please enter your name for the event registration.');
      return;
    }
    if (!isValidEmail(recipientEmail)) {
      setErrorMsg('Please enter a valid email address to receive your confirmation.');
      return;
    }
    if (!hasGmailToken || !onGetAccessToken()) {
      setErrorMsg(
        'Please sign in with Google below so CampusConnect can send your confirmation email via Gmail.'
      );
      return;
    }
    setIsConfirmStep(true);
  };

  const handleConfirmAndSend = async () => {
    if (!event) return;
    const token = onGetAccessToken();
    if (!token) {
      onAuthInvalidated();
      setIsConfirmStep(false);
      setErrorMsg('Your Gmail session is not active. Please sign in with Google again.');
      return;
    }

    setErrorMsg(null);
    setErrorActionUrl(null);
    setIsSending(true);
    const confirmationCode = createConfirmationCode();

    try {
      const result = await sendRsvpConfirmationEmail({
        accessToken: token,
        senderEmail: googleUser?.email,
        recipientEmail: recipientEmail.trim(),
        attendeeName: attendeeName.trim(),
        event,
        confirmationCode,
        notes,
      });

      onRsvpConfirmed({
        eventId: event.id,
        attendeeName: attendeeName.trim(),
        email: recipientEmail.trim(),
        notes: notes.trim() || undefined,
        confirmedAt: new Date().toISOString(),
        confirmationCode,
        emailSent: true,
        gmailMessageId: result.messageId,
      });
      setIsConfirmStep(false);
    } catch (err: unknown) {
      if (err instanceof GmailSendError) {
        if (err.isAuthError) {
          onAuthInvalidated();
        }
        if (err.actionUrl) {
          setErrorActionUrl(err.actionUrl);
        }
      }
      const message =
        err instanceof Error ? err.message : 'Failed to send RSVP confirmation email.';
      setErrorMsg(message);
      setIsConfirmStep(false);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <AnimatePresence>
      {event && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="rsvp-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-5 shadow-xl sm:rounded-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="min-w-0">
                <p className={`text-xs font-semibold ${CATEGORY_STYLES[event.category].textColor}`}>
                  {event.category} · <span className="font-mono text-slate-600">{event.displayDate}</span>
                </p>
                <h2
                  id="rsvp-modal-title"
                  className="mt-1 font-display text-xl font-bold leading-snug text-slate-900 [text-wrap:balance]"
                >
                  {existingRsvp ? 'Registration Confirmed' : `RSVP for ${event.title}`}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {event.location}, {event.building} · {event.timeRange}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close RSVP dialog"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {existingRsvp ? (
              /* Existing Confirmed RSVP State */
              <div className="mt-6 space-y-5">
                <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />
                    <div>
                      <p className="font-display text-sm font-bold text-teal-950">
                        You are registered for {event.title}
                      </p>
                      <p className="mt-1 text-sm text-teal-900">
                        Confirmation email sent via Gmail to{' '}
                        <span className="font-semibold">{existingRsvp.email}</span>.
                      </p>
                      <p className="mt-2 font-mono text-xs text-teal-800 tabular-nums">
                        Reference: {existingRsvp.confirmationCode}
                      </p>
                    </div>
                  </div>
                </div>

                <dl className="grid grid-cols-1 gap-3 border-y border-slate-200 py-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Attendee</dt>
                    <dd className="mt-0.5 font-medium text-slate-900">{existingRsvp.attendeeName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Email Sent To</dt>
                    <dd className="mt-0.5 truncate font-medium text-slate-900">{existingRsvp.email}</dd>
                  </div>
                </dl>

                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => downloadEventIcs(event)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 cursor-pointer"
                  >
                    <CalendarPlus className="h-4 w-4 text-slate-600" aria-hidden="true" />
                    <span>Add to Calendar</span>
                  </button>

                  {!confirmCancelRsvp ? (
                    <button
                      type="button"
                      onClick={() => setConfirmCancelRsvp(true)}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                    >
                      Cancel Registration
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmCancelRsvp(false)}
                        className="min-h-[38px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Keep RSVP
                      </button>
                      <button
                        type="button"
                        onClick={() => onCancelRsvp(event.id)}
                        className="min-h-[38px] rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800 cursor-pointer"
                      >
                        Confirm Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : isConfirmStep ? (
              /* Explicit Confirmation Step before calling Gmail API */
              <div className="mt-6 space-y-5">
                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4">
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />
                    <div className="text-sm text-slate-800">
                      <p className="font-display font-bold text-slate-900">
                        Confirm Registration & Email Delivery
                      </p>
                      <p className="mt-1.5 leading-relaxed text-slate-700">
                        CampusConnect will register <span className="font-semibold">{attendeeName}</span>{' '}
                        for <span className="font-semibold">{event.title}</span> and send a
                        confirmation email via your connected Gmail account (
                        <span className="font-mono text-xs">{googleUser?.email || 'your account'}</span>)
                        to <span className="font-semibold">{recipientEmail}</span>.
                      </p>
                    </div>
                  </div>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 break-words [overflow-wrap:anywhere]"
                  >
                    <p>{errorMsg}</p>
                    {errorActionUrl && (
                      <a
                        href={errorActionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 font-semibold text-rose-900 underline underline-offset-4 hover:text-rose-950"
                      >
                        <span>Enable Gmail API in Google Cloud Console</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                )}

                <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
                  <button
                    type="button"
                    disabled={isSending}
                    onClick={() => setIsConfirmStep(false)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
                  >
                    Back to Edit
                  </button>
                  <button
                    type="button"
                    disabled={isSending}
                    onClick={handleConfirmAndSend}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{isSending ? 'Sending Confirmation...' : 'Confirm RSVP & Send Email'}</span>
                  </button>
                </div>
              </div>
            ) : (
              /* Registration Details + Google Sign-In Step */
              <div className="mt-5 space-y-4">
                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 break-words [overflow-wrap:anywhere]"
                  >
                    <p>{errorMsg}</p>
                    {errorActionUrl && (
                      <a
                        href={errorActionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 font-semibold text-rose-900 underline underline-offset-4 hover:text-rose-950"
                      >
                        <span>Enable Gmail API in Google Cloud Console</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                )}

                {/* Google Gmail Connection Box */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  {hasGmailToken && googleUser ? (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-teal-700">
                          Gmail Connected for Confirmation Emails
                        </p>
                        <p className="mt-0.5 truncate text-sm font-medium text-slate-800">
                          {googleUser.email}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await onGoogleSignOut();
                          await handleConnectGoogle();
                        }}
                        disabled={isSigningIn}
                        className="text-xs font-semibold text-slate-600 underline underline-offset-4 hover:text-slate-900 cursor-pointer"
                      >
                        {isSigningIn ? 'Reconnecting...' : 'Switch account'}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <p className="font-display text-sm font-bold text-slate-900">
                          Connect Google to Receive Your Confirmation Email
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          Sign in with Google and allow Gmail sending so CampusConnect can email
                          your registration confirmation with your permission.
                        </p>
                      </div>
                      <GoogleSignInButton
                        onClick={handleConnectGoogle}
                        disabled={isSigningIn}
                        label={isSigningIn ? 'Connecting Google...' : 'Sign in with Google'}
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="rsvp-name" className="block text-sm font-semibold text-slate-800">
                    Your Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="rsvp-name"
                    type="text"
                    required
                    value={attendeeName}
                    onChange={(e) => setAttendeeName(e.target.value)}
                    placeholder="e.g., Alex Rivera"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="rsvp-email" className="block text-sm font-semibold text-slate-800">
                    Confirmation Email Address <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="rsvp-email"
                    type="email"
                    required
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="rsvp-notes" className="block text-sm font-semibold text-slate-800">
                    Note for Organizer <span className="font-normal text-slate-500">(optional)</span>
                  </label>
                  <input
                    id="rsvp-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Dietary preference or accessibility request"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 focus:outline-none"
                  />
                </div>

                <div className="flex flex-col-reverse gap-2.5 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleProceedToConfirm}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 cursor-pointer"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>Review & Confirm RSVP</span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
