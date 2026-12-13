const API = '/api';
const PANEL_STORAGE_KEY = 'apex.panel.role';

export type PanelRole = 'STUDENT' | 'CLINICAL_INSTRUCTOR';

let accessToken: string | null = null;
export function setAccessToken(token: string | null) {
  accessToken = token;
}
export function getAccessToken() {
  return accessToken;
}

export function getPanelRole(): PanelRole | null {
  try {
    const val = sessionStorage.getItem(PANEL_STORAGE_KEY);
    if (val === 'STUDENT' || val === 'CLINICAL_INSTRUCTOR') return val;
    return null;
  } catch {
    return null;
  }
}

export function setPanelRole(role: PanelRole | null) {
  try {
    if (role) sessionStorage.setItem(PANEL_STORAGE_KEY, role);
    else sessionStorage.removeItem(PANEL_STORAGE_KEY);
  } catch {
    /* ignore storage restrictions */
  }
}

export type AuthSession = { user: any; accessToken: string };
let refreshing: Promise<AuthSession | null> | null = null;

export async function refreshSession(): Promise<AuthSession | null> {
  if (!refreshing) {
    const panel = getPanelRole();
    const qs = panel ? `?panel=${encodeURIComponent(panel)}` : '';
    const headers: Record<string, string> = panel ? { 'x-apex-panel': panel } : {};
    refreshing = fetch(`${API}/auth/refresh${qs}`, {
      method: 'POST',
      credentials: 'include',
      headers,
    })
      .then(async (r) => {
        if (!r.ok || r.status === 204) return null;
        const data = (await r.json()) as AuthSession;
        if (!data.accessToken || !data.user) return null;
        setAccessToken(data.accessToken);
        if (data.user.role === 'STUDENT' || data.user.role === 'CLINICAL_INSTRUCTOR') {
          setPanelRole(data.user.role);
        }
        return data;
      })
      .catch(() => null)
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
  const panel = getPanelRole();
  if (panel) headers.set('x-apex-panel', panel);

  let res = await fetch(`${API}${path}`, { ...init, headers, credentials: 'include' });
  if (res.status === 401 && path !== '/auth/login' && path !== '/auth/refresh') {
    const renewed = await refreshSession();
    if (renewed?.accessToken) {
      headers.set('Authorization', `Bearer ${renewed.accessToken}`);
      res = await fetch(`${API}${path}`, { ...init, headers, credentials: 'include' });
    } else {
      setAccessToken(null);
    }
  }
  if (!res.ok) throw await responseError(res);
  return res.status === 204 ? (undefined as T) : res.json();
}

async function responseError(res: Response) {
  const data = await res.json().catch(() => ({}));
  const fields = data.issues?.fieldErrors;
  const detail = fields ? Object.values(fields).flat().filter(Boolean).join(' · ') : '';
  return new Error(detail || data.error || `Request failed (${res.status})`);
}
