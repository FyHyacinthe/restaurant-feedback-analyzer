import { ApiError } from './errors.js';

export { ApiError };

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const BASE = '/api';

// Import dynamique : les mocks ne sont pas embarqués dans le build de production.
const mock = () => import('./mock/handlers.js');

const STATUS_MESSAGES = {
  404: 'Ressource introuvable.',
  422: 'Les données envoyées sont invalides.',
  429: 'Trop de requêtes. Patientez un instant.',
};

async function request(path, { method = 'GET', body, params, signal } = {}) {
  const url = new URL(BASE + path, window.location.origin);
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value);
  }

  let res;
  try {
    res = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError('Impossible de joindre le serveur. Vérifiez votre connexion.', {
      status: 0,
      code: 'network',
    });
  }

  if (!res.ok) {
    let detail;
    try {
      const data = await res.json();
      if (typeof data.detail === 'string') detail = data.detail;
    } catch {
      /* corps non JSON */
    }
    const fallback =
      STATUS_MESSAGES[res.status] ??
      (res.status >= 500 ? 'Le serveur a rencontré une erreur. Réessayez dans un instant.' : 'Requête refusée.');
    throw new ApiError(detail ?? fallback, { status: res.status, code: 'http' });
  }
  return res.json();
}

// POST /api/predict
export async function predict({ text, rating } = {}, { signal } = {}) {
  const body = { text };
  if (rating !== undefined && rating !== null && rating !== '') body.rating = Number(rating);
  if (USE_MOCK) return (await mock()).predict(body);
  return request('/predict', { method: 'POST', body, signal });
}

// GET /api/reviews?page=&limit=&sentiment=&aspect=
export async function getReviews(params = {}, { signal } = {}) {
  if (USE_MOCK) return (await mock()).getReviews(params);
  return request('/reviews', { params, signal });
}

// GET /api/stats
export async function getStats({ signal } = {}) {
  if (USE_MOCK) return (await mock()).getStats();
  return request('/stats', { signal });
}

// GET /api/monitoring/drift
export async function getDrift({ signal } = {}) {
  if (USE_MOCK) return (await mock()).getDrift();
  return request('/monitoring/drift', { signal });
}

// GET /api/monitoring/health
export async function getHealth({ signal } = {}) {
  if (USE_MOCK) return (await mock()).getHealth();
  return request('/monitoring/health', { signal });
}
