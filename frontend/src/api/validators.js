import { ApiError } from './errors.js';

// Vérifie la forme des réponses AVANT qu'elles n'atteignent les composants.
// Champs obligatoires invalides : ApiError « invalid ». Champs optionnels invalides : ignorés.
const SENTIMENTS = ['positif', 'neutre', 'negatif'];

const bad = (what) => new ApiError(`Réponse inattendue du serveur (${what}).`, { code: 'invalid' });
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isStr = (v) => typeof v === 'string';

const obj = (v, what) => {
  if (!isObj(v)) throw bad(what);
  return v;
};
const arr = (v, what) => {
  if (!Array.isArray(v)) throw bad(what);
  return v;
};
const num = (v, what) => {
  if (!isNum(v)) throw bad(what);
  return v;
};
const str = (v, what) => {
  if (!isStr(v)) throw bad(what);
  return v;
};
const sentiment = (v, what) => {
  if (!SENTIMENTS.includes(v)) throw bad(what);
  return v;
};
const counts = (o, what) => Object.fromEntries(SENTIMENTS.map((k) => [k, num(o[k], `${what}.${k}`)]));

function aspects(list, what) {
  return arr(list ?? [], what).map((a) => {
    obj(a, what);
    return { aspect: str(a.aspect, what), sentiment: str(a.sentiment, what) };
  });
}

function explanation(e) {
  if (!isObj(e) || !Array.isArray(e.top_words)) return undefined;
  const top_words = e.top_words
    .filter((w) => isObj(w) && isStr(w.word) && isNum(w.weight))
    .map(({ word, weight }) => ({ word, weight }));
  return { top_words };
}

export function validatePredict(d) {
  obj(d, 'predict');
  if (!isStr(d.id) && !isNum(d.id)) throw bad('predict.id');
  return {
    id: d.id,
    sentiment: sentiment(d.sentiment, 'predict.sentiment'),
    confidence: num(d.confidence, 'predict.confidence'),
    aspects: aspects(d.aspects, 'predict.aspects'),
    explanation: explanation(d.explanation),
    created_at: str(d.created_at, 'predict.created_at'),
  };
}

function review(r) {
  obj(r, 'reviews.items');
  if (!isStr(r.id) && !isNum(r.id)) throw bad('reviews.id');
  return {
    id: r.id,
    text: str(r.text, 'reviews.text'),
    rating: isNum(r.rating) ? r.rating : null,
    sentiment: sentiment(r.sentiment, 'reviews.sentiment'),
    confidence: num(r.confidence, 'reviews.confidence'),
    aspects: aspects(r.aspects, 'reviews.aspects'),
    created_at: str(r.created_at, 'reviews.created_at'),
  };
}

export function validateReviews(d) {
  obj(d, 'reviews');
  return {
    items: arr(d.items, 'reviews.items').map(review),
    total: num(d.total, 'reviews.total'),
    page: isNum(d.page) ? d.page : 1,
  };
}

export function validateStats(d) {
  obj(d, 'stats');
  return {
    total: num(d.total, 'stats.total'),
    distribution: counts(obj(d.distribution, 'stats.distribution'), 'stats.distribution'),
    aspects: arr(d.aspects, 'stats.aspects').map((a) => {
      obj(a, 'stats.aspects');
      return {
        aspect: str(a.aspect, 'stats.aspects'),
        positif: num(a.positif, 'stats.aspects'),
        negatif: num(a.negatif, 'stats.aspects'),
      };
    }),
    timeline: arr(d.timeline, 'stats.timeline').map((w) => {
      obj(w, 'stats.timeline');
      return { date: str(w.date, 'stats.timeline'), ...counts(w, 'stats.timeline') };
    }),
    recurring_issues: arr(d.recurring_issues ?? [], 'stats.recurring_issues').map((i) => {
      obj(i, 'stats.recurring_issues');
      return { aspect: str(i.aspect, 'stats.recurring_issues'), count: num(i.count, 'stats.recurring_issues') };
    }),
  };
}

function performance(p) {
  if (!isObj(p)) return undefined;
  if (p.available !== true) {
    return {
      available: false,
      reason: isStr(p.reason) ? p.reason : 'Performance non évaluée.',
      degraded: false,
    };
  }
  const scores = (s) =>
    isObj(s) && isNum(s.accuracy) && isNum(s.f1_macro)
      ? { n: isNum(s.n) ? s.n : undefined, accuracy: s.accuracy, f1_macro: s.f1_macro }
      : null;
  const reference = scores(p.reference);
  const current = scores(p.current);
  if (!reference || !current || !isNum(p.accuracy_drop)) return undefined;
  return { available: true, reference, current, accuracy_drop: p.accuracy_drop, degraded: Boolean(p.degraded) };
}

function distribution(d) {
  if (!isObj(d) || !isObj(d.reference) || !isObj(d.current)) return undefined;
  const pick = (o) => Object.fromEntries(SENTIMENTS.map((k) => [k, isNum(o[k]) ? o[k] : 0]));
  return { reference: pick(d.reference), current: pick(d.current) };
}

export function validateDrift(d) {
  obj(d, 'drift');
  const features = arr(d.features, 'drift.features').map((f) => {
    obj(f, 'drift.features');
    if (typeof f.drifted !== 'boolean') throw bad('drift.features.drifted');
    return { name: str(f.name, 'drift.features.name'), score: num(f.score, 'drift.features.score'), drifted: f.drifted };
  });
  const out = {
    status: str(d.status, 'drift.status'),
    drift_score: num(d.drift_score, 'drift.drift_score'),
    threshold: num(d.threshold, 'drift.threshold'),
    last_checked: str(d.last_checked, 'drift.last_checked'),
    features,
    retrain_recommended: Boolean(d.retrain_recommended),
    report_url: isStr(d.report_url) ? d.report_url : null,
  };
  const perf = performance(d.performance);
  if (perf) out.performance = perf;
  const dist = distribution(d.prediction_distribution);
  if (dist) out.prediction_distribution = dist;
  if (isObj(d.sample_sizes) && isNum(d.sample_sizes.reference) && isNum(d.sample_sizes.current)) {
    out.sample_sizes = { reference: d.sample_sizes.reference, current: d.sample_sizes.current };
  }
  if (d.demo === true) out.demo = true;
  return out;
}

export function validateHealth(d) {
  obj(d, 'health');
  return {
    status: str(d.status, 'health.status'),
    model_version: isStr(d.model_version) || isNum(d.model_version) ? String(d.model_version) : '—',
    uptime_s: num(d.uptime_s, 'health.uptime_s'),
    latency_ms_p50: num(d.latency_ms_p50, 'health.latency_ms_p50'),
    predictions_24h: num(d.predictions_24h, 'health.predictions_24h'),
  };
}
