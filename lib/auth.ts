export type Customer = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  status: string;
  email_verified: boolean;
};

export type CustomerSession = {
  accessToken: string;
  user: Customer;
};

export type LoginInput = { email: string; password: string };
export type RegisterInput = LoginInput & {
  first_name: string;
  last_name: string;
  phone: string;
};

// Keep the existing versioned auth base, including for refresh and me.
const authBase = "auth/v1";
const initialState = { session: null as CustomerSession | null, initialized: false };
let state = initialState;
let accessToken: string | null = null;
let generation = 0;
let refreshPromise: Promise<string> | null = null;
let initializationPromise: Promise<void> | null = null;
const listeners = new Set<() => void>();

export const getAuthSnapshot = () => state;
export const getServerAuthSnapshot = () => initialState;
export function subscribeAuth(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function publish(session: CustomerSession | null, initialized = state.initialized) {
  state = { session, initialized };
  listeners.forEach((listener) => listener());
}

export function signIn(session: CustomerSession) {
  generation++;
  accessToken = session.accessToken;
  publish(session, true);
}

function clearAuthentication(redirect: boolean) {
  generation++;
  accessToken = null;
  publish(null, true);
  if (redirect && typeof window !== "undefined" && window.location.pathname !== "/login") {
    window.location.replace("/login");
  }
}

export async function signOut(): Promise<void> {
  try {
    await send(`${authBase}/logout`, { method: "POST" }, accessToken);
  } catch {
    return;
  } finally {
    clearAuthentication(true);
  }
}

function apiUrl(path: string) {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!configured) throw new Error("The service is unavailable. Please try again later.");
  const base = new URL(`${configured.replace(/\/+$/, "")}/`);
  const url = new URL(path, base);
  // Never leak credentials to a URL outside the configured API.
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) {
    throw new Error("Request URL is outside the configured API.");
  }
  return url;
}

function send(path: string, options: RequestInit, token: string | null) {
  const headers = new Headers(options.headers);
  headers.delete("Authorization");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(apiUrl(path), {
    ...options,
    headers,
    credentials: "include", // fetch equivalent of Axios withCredentials: true
    cache: "no-store",
  });
}

async function readResult(response: Response) {
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true) {
    throw new Error(
      typeof result?.message === "string"
        ? result.message
        : `Request failed (${response.status}). Please try again.`,
    );
  }
  return result;
}

function readAccessToken(data: { accessToken?: unknown } | undefined): string {
  if (typeof data?.accessToken !== "string" || !data.accessToken.trim()) {
    throw new Error("Invalid authentication response: expected data.accessToken.");
  }
  return data.accessToken;
}

function readCustomer(user: Customer | undefined): Customer {
  if (
    !user || typeof user.id !== "string" || !user.id ||
    typeof user.first_name !== "string" || typeof user.last_name !== "string" ||
    typeof user.email !== "string" || typeof user.role !== "string" ||
    typeof user.status !== "string" || typeof user.email_verified !== "boolean"
  ) {
    throw new Error("Invalid profile response: expected data.user with customer fields.");
  }
  return user;
}

// Raw transport deliberately bypasses 401 recovery. All callers share one rotation.
function refreshAccessToken(): Promise<string> {
  if (refreshPromise) return refreshPromise;
  const startedGeneration = generation;
  refreshPromise = (async () => {
    const result = await readResult(await send(`${authBase}/refresh`, { method: "POST" }, null));
    const token = readAccessToken(result.data);
    if (generation !== startedGeneration) throw new Error("Authentication changed during refresh.");
    accessToken = token;
    if (state.session) publish({ ...state.session, accessToken: token });
    return token;
  })().finally(() => { refreshPromise = null; });
  return refreshPromise;
}

export function initializeAuthentication(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (initializationPromise) return initializationPromise;
  if (state.initialized) return Promise.resolve();
  const startedGeneration = generation;
  // Remove the previous persisted session without ever reading or restoring it.
  try { window.sessionStorage.removeItem("cozy.customer-session"); } catch { /* Storage may be disabled. */ }
  initializationPromise = (async () => {
    try {
      const token = await refreshAccessToken();
      // Backend contract to confirm: GET auth/v1/me -> { success: true, data: { user } }.
      const result = await readResult(await send(`${authBase}/me`, { method: "GET" }, token));
      const user = readCustomer(result.data?.user);
      if (generation === startedGeneration) publish({ accessToken: token, user }, true);
    } catch {
      if (generation === startedGeneration) clearAuthentication(false);
    }
  })();
  return initializationPromise;
}

type ApiOptions = RequestInit & { authenticated?: boolean };

// Use for browser API requests; public calls opt out of bearer tokens and recovery.
export async function apiFetch(path: string, { authenticated = true, ...options }: ApiOptions = {}) {
  // Validate before initialization so an invalid destination cannot trigger requests.
  apiUrl(path);
  if (authenticated && typeof window === "undefined") {
    throw new Error("Authenticated requests must run in the browser.");
  }
  if (authenticated) await initializeAuthentication();
  options.signal?.throwIfAborted();
  const startedGeneration = generation;
  const sentToken = authenticated ? accessToken : null;
  const response = await send(path, options, sentToken);
  if (!authenticated || response.status !== 401) return response;
  options.signal?.throwIfAborted();
  // A different sign-in or another failed request already invalidated this request.
  if (generation !== startedGeneration) return response;

  let token: string;
  try {
    // A late 401 from an old token should reuse the already-refreshed token.
    token = accessToken && accessToken !== sentToken ? accessToken : await refreshAccessToken();
  } catch (error) {
    if (generation === startedGeneration) clearAuthentication(true);
    throw error;
  }
  options.signal?.throwIfAborted();
  if (generation !== startedGeneration) return response;
  // Exactly one retry; no recursive interceptor and no retry on login/register.
  const retried = await send(path, options, token);
  if (retried.status === 401 && generation === startedGeneration) clearAuthentication(true);
  return retried;
}

async function authRequest(
  action: "login" | "register",
  input: LoginInput | RegisterInput,
  signal?: AbortSignal,
) {
  // Finish startup/cookie rotation before allowing an explicit sign-in to replace it.
  await initializeAuthentication();
  if (refreshPromise) await refreshPromise.catch(() => undefined);
  let response: Response;
  try {
    response = await apiFetch(`${authBase}/customer/${action}`, {
      method: "POST",
      authenticated: false,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error("Unable to connect. Please check your connection and try again.");
  }
  return readResult(response);
}

export async function registerCustomer(input: RegisterInput, signal?: AbortSignal) {
  await authRequest("register", input, signal);
}

export async function loginCustomer(input: LoginInput, signal?: AbortSignal): Promise<CustomerSession> {
  const result = await authRequest("login", input, signal);
  return { accessToken: readAccessToken(result.data), user: readCustomer(result.data?.user) };
}
