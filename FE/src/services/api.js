export const TOKEN_KEY = "roadwiseToken";
export const SESSION_KEY = "roadwiseCurrentUser";

const isLocal =
  location.hostname === "localhost" || location.hostname === "127.0.0.1";

// Optional override: create Frontend-React/.env.local containing
// VITE_API_URL=https://roadwise-optimizingeverymile.onrender.com/api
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

export async function api(path, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(API_BASE_URL + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Please try again in a moment.");
  }

  const data = await response.json().catch(() => ({}));

  // Expired or invalid session: clear it and go back to the landing page.
  if (response.status === 401 && !path.startsWith("/auth/login")) {
    clearSession();
    window.location.href = "/";
    throw new Error(data.message || "Please log in again.");
  }

  if (!response.ok) {
    const details = Array.isArray(data.errors) ? " " + data.errors.join(" ") : "";
    throw new Error((data.message || "Something went wrong.") + details);
  }

  return data;
}

// Fetch every record of a list endpoint, 100 per page.
export async function apiAll(path) {
  const limit = 100;
  let page = 1;
  let all = [];

  while (true) {
    const batch = await api(`${path}?limit=${limit}&page=${page}`);
    all = all.concat(batch);

    if (batch.length < limit) {
      return all;
    }
    page++;
  }
}