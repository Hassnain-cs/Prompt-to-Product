import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const SCOPES = ['https://www.googleapis.com/auth/gmail.send'];

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  provider.addScope(scope);
}
// Force account picker and consent prompt so incremental Gmail send scope is explicitly granted.
provider.setCustomParameters({
  prompt: 'select_account consent',
});

let isSigningIn = false;
// Access token is strictly cached in memory (never localStorage or sessionStorage).
let cachedAccessToken: string | null = null;

async function verifyTokenHasGmailSendScope(accessToken: string): Promise<{
  ok: boolean;
  grantedScopes: string[];
}> {
  try {
    const res = await fetch(
      `https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=${encodeURIComponent(accessToken)}`
    );
    if (!res.ok) {
      return { ok: true, grantedScopes: [] };
    }
    const data = (await res.json()) as { scope?: string };
    const grantedScopes = (data.scope || '').split(/\s+/).filter(Boolean);
    const hasGmailSend = grantedScopes.some(
      (s) =>
        s === 'https://www.googleapis.com/auth/gmail.send' ||
        s === 'https://mail.google.com/' ||
        s === 'https://www.googleapis.com/auth/gmail.compose' ||
        s === 'https://www.googleapis.com/auth/gmail.modify'
    );
    return { ok: hasGmailSend, grantedScopes };
  } catch {
    // If tokeninfo is unreachable, let the Gmail API call validate the token directly.
    return { ok: true, grantedScopes: [] };
  }
}

export function initGoogleAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: (user: User | null) => void
) {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.(user);
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.(null);
    }
  });
}

export async function signInWithGoogle(): Promise<{
  user: User;
  accessToken: string;
}> {
  isSigningIn = true;
  try {
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Google sign-in completed, but no access token was returned.');
    }

    const scopeCheck = await verifyTokenHasGmailSendScope(credential.accessToken);
    if (!scopeCheck.ok) {
      cachedAccessToken = null;
      throw new Error(
        'Gmail send permission was not granted. Please sign in again and check the box allowing CampusConnect to send email on your behalf.'
      );
    }

    cachedAccessToken = credential.accessToken;
    return {
      user: result.user,
      accessToken: cachedAccessToken,
    };
  } finally {
    isSigningIn = false;
  }
}

export function getGmailAccessToken(): string | null {
  return cachedAccessToken;
}

export function clearGmailAccessToken(): void {
  cachedAccessToken = null;
}

export async function signOutGoogle(): Promise<void> {
  cachedAccessToken = null;
  await auth.signOut();
}
