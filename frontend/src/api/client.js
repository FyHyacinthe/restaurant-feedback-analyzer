import { ApiError } from './errors.js';
import {
  validateDrift,
  validateHealth,
  validatePredict,
  validateReviews,
  validateStats,
} from './validators.js';

export { ApiError };

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const BASE = '/api';
const TIMEOUT_MS = 15000;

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

  // Délai maximal, et annulation possible par l'appelant
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, TIMEOUT_MS);
  const forward = () => controller.abort();
  if (signal?.aborted) controller.abort();
  else signal?.addEventListener('abort', forward);

  let res;
  try {
    res = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    if (timedOut) {
      throw new ApiError('Le serveur met trop de temps à répondre. Réessayez dans un instant.', {
        code: 'timeout',
      });
    }
    if (err?.name === 'AbortError') throw err;
    throw new ApiError('Impossible de joindre le serveur. Vérifiez votre connexion.', {
      status: 0,
      code: 'network',
    });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', forward);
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
      (res.status >= 500
        ? 'Le serveur a rencontré une erreur. Réessayez dans un instant.'
        : 'Requête refusée.');
    throw new ApiError(detail ?? fallback, { status: res.status, code: 'http' });
  }

  try {
    return await res.json();
  } catch {
    throw new ApiError('Réponse invalide du serveur.', { status: res.status, code: 'invalid' });
  }
}

// Toute erreur qui sort du client est une ApiError (ou une annulation) : jamais d'erreur technique brute.
async function guard(run) {
  try {
    return await run();
  } catch (err) {
    if (err instanceof ApiError || err?.name === 'AbortError') throw err;
    throw new ApiError("Une erreur inattendue s'est produite.", { code: 'unknown' });
  }
}

// POST /api/predict
export function predict({ text, rating } = {}, { signal } = {}) {
  const body = { text };
  if (rating !== undefined && rating !== null && rating !== '') body.rating = Number(rating);
  return guard(async () =>
    validatePredict(
      USE_MOCK ? await (await mock()).predict(body) : await request('/predict', { method: 'POST', body, signal }),
    ),
  );
}

// GET /api/reviews?page=&limit=&sentiment=&aspect=&aspect_sentiment=&q=&sort=
export function getReviews(params = {}, { signal } = {}) {
  return guard(async () =>
    validateReviews(
      USE_MOCK ? await (await mock()).getReviews(params) : await request('/reviews', { params, signal }),
    ),
  );
}

// GET /api/stats
export function getStats({ signal } = {}) {
  return guard(async () =>
    validateStats(USE_MOCK ? await (await mock()).getStats() : await request('/stats', { signal })),
  );
}

// GET /api/monitoring/drift
export function getDrift({ signal } = {}) {
  return guard(async () =>
    validateDrift(USE_MOCK ? await (await mock()).getDrift() : await request('/monitoring/drift', { signal })),
  );
}

// GET /api/monitoring/health
export function getHealth({ signal } = {}) {
  return guard(async () =>
    validateHealth(USE_MOCK ? await (await mock()).getHealth() : await request('/monitoring/health', { signal })),
  );
}
