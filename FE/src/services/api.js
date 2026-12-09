export const TOKEN_KEY = "roadwiseToken";
export const SESSION_KEY = "roadwiseCurrentUser";

const isLocal =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (isLocal
    ? "http://localhost:5000/api"
    : "https://roadwise-optimizingeverymile.onrender.com/api");

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveSession(data) {
  localStorage.setItem(TOKEN_KEY, data.token);
  localStorage.setItem(SESSION_KEY, JSON.stringify(data.user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(SESSION_KEY);
}

export async function api(path, { method = "GET", body, headers: extraHeaders = {} } = {}) {
  const headers = { "Content-Type": "application/json", ...extraHeaders };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("Cannot reach the server. Please try again in a moment.");
  }

  const data = await response.json().catch(() => ({}));

  if (response.status === 401 && !path.startsWith("/auth/login")) {
    clearSession();
    window.location.href = "/";
    throw new Error(data.message || "Please log in again.");
  }

  if (!response.ok) {
    const details = Array.isArray(data.errors) ? ` ${data.errors.join(" ")}` : "";
    throw new Error((data.message || "Something went wrong.") + details);
  }
  return data;
}

// Preserves existing query parameters while adding pagination parameters.
export async function apiAll(path) {
  const url = new URL(path, window.location.origin);
  const all = [];
  const limit = 100;
  let page = 1;

  while (true) {
    url.searchParams.set("limit", String(limit));
    url.searchParams.set("page", String(page));
    const query = `${url.pathname}${url.search}`;
    const batch = await api(query);
    if (!Array.isArray(batch)) {
      throw new Error("The server returned an unexpected list response.");
    }
    all.push(...batch);
    if (batch.length < limit) return all;
    page += 1;
  }
}