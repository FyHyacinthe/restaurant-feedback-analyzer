import { ApiError } from '../errors.js';
import { getOption } from './options.js';
import { addReview, reviews } from './store.js';
import { computeStats } from './stats.js';
import { buildDrift } from './drift.js';
import { analyze } from './analyzer.js';

const STARTED_AT = Date.now();

const norm = (s) =>
  String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const byDate = (a, b) => a.created_at.localeCompare(b.created_at);
const nullsLast = (get, dir) => (a, b) => {
  const x = get(a);
  const y = get(b);
  if (x == null && y == null) return 0;
  if (x == null) return 1;
  if (y == null) return -1;
  return dir * (x - y);
};
const SORTS = {
  date_desc: (a, b) => byDate(b, a),
  date_asc: byDate,
  note_desc: nullsLast((r) => r.rating, -1),
  note_asc: nullsLast((r) => r.rating, 1),
  confiance_asc: (a, b) => a.confidence - b.confidence,
};

async function simulate(name, fn) {
  const fixed = getOption('mock_delay', null);
  const ms = fixed !== null && !Number.isNaN(Number(fixed)) ? Number(fixed) : 250 + Math.random() * 350;
  await new Promise((resolve) => setTimeout(resolve, ms));

  const forced = getOption('mock_error', 'off');
  if (forced === 'all' || forced === name) {
    throw new ApiError('Erreur simulée : le serveur a rencontré un problème.', {
      status: 500,
      code: 'mock',
    });
  }
  return structuredClone(fn());
}

export function predict({ text, rating }) {
  return simulate('predict', () => {
    const clean = typeof text === 'string' ? text.trim() : '';
    if (clean.length < 3) {
      throw new ApiError("Le texte de l'avis est vide ou trop court.", { status: 422, code: 'validation' });
    }
    if (clean.length > 1000) {
      throw new ApiError("L'avis dépasse 1 000 caractères.", { status: 422, code: 'validation' });
    }
    if (rating != null && !(rating >= 1 && rating <= 5)) {
      throw new ApiError('La note doit être comprise entre 1 et 5.', { status: 422, code: 'validation' });
    }

    const { sentiment, confidence, aspects, top_words } = analyze(clean, rating);
    const id = `rev_${String(reviews.length + 1).padStart(3, '0')}`;
    const created_at = new Date().toISOString();

    addReview({ id, text: clean, rating: rating ?? null, sentiment, confidence, aspects, created_at });
    return { id, sentiment, confidence, aspects, explanation: { top_words }, created_at };
  });
}

// Paramètres : page, limit, sentiment, aspect, aspect_sentiment, q, sort
export function getReviews({ page = 1, limit = 10, sentiment, aspect, aspect_sentiment, q, sort } = {}) {
  return simulate('reviews', () => {
    const p = Math.max(1, parseInt(page, 10) || 1);
    const l = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    let items = [...reviews];
    if (sentiment) items = items.filter((r) => r.sentiment === sentiment);
    if (aspect) {
      items = items.filter((r) =>
        r.aspects.some((a) => a.aspect === aspect && (!aspect_sentiment || a.sentiment === aspect_sentiment)),
      );
    }
    const needle = norm(q).trim();
    if (needle) items = items.filter((r) => norm(r.text).includes(needle));
    items.sort(SORTS[sort] ?? SORTS.date_desc);
    return { items: items.slice((p - 1) * l, p * l), total: items.length, page: p };
  });
}

export function getStats() {
  return simulate('stats', () => computeStats(getOption('mock_empty', 'off') === 'on' ? [] : reviews));
}

export function getDrift() {
  return simulate('drift', () => buildDrift(getOption('mock_drift', 'alert')));
}

export function getHealth() {
  return simulate('health', () => {
    const since = Date.now() - 24 * 3600 * 1000;
    return {
      status: getOption('mock_health', 'ok'),
      model_version: 'v1.0.0',
      uptime_s: 3 * 86400 + Math.floor((Date.now() - STARTED_AT) / 1000),
      latency_ms_p50: 42,
      predictions_24h: reviews.filter((r) => new Date(r.created_at).getTime() >= since).length,
    };
  });
}
