import { ASPECT_KEYS } from './data.js';

function weekStart(iso) {
  const d = new Date(iso);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

// Toutes les stats sont calculées à partir des avis : elles restent cohérentes.
export function computeStats(reviews) {
  const distribution = { positif: 0, neutre: 0, negatif: 0 };
  const aspects = Object.fromEntries(
    ASPECT_KEYS.map((k) => [k, { aspect: k, positif: 0, negatif: 0 }]),
  );
  const weeks = new Map();

  for (const r of reviews) {
    distribution[r.sentiment] += 1;
    for (const a of r.aspects) aspects[a.aspect][a.sentiment] += 1;
    const w = weekStart(r.created_at);
    const row = weeks.get(w) ?? { date: w, positif: 0, neutre: 0, negatif: 0 };
    row[r.sentiment] += 1;
    weeks.set(w, row);
  }

  const keys = [...weeks.keys()].sort();
  const timeline = [];
  if (keys.length) {
    const last = new Date(keys[keys.length - 1]);
    for (const d = new Date(keys[0]); d <= last; d.setUTCDate(d.getUTCDate() + 7)) {
      const k = d.toISOString().slice(0, 10);
      timeline.push(weeks.get(k) ?? { date: k, positif: 0, neutre: 0, negatif: 0 });
    }
  }

  const recurring_issues = Object.values(aspects)
    .filter((a) => a.negatif >= 2)
    .map((a) => ({ aspect: a.aspect, count: a.negatif }))
    .sort((x, y) => y.count - x.count)
    .slice(0, 5);

  return {
    total: reviews.length,
    distribution,
    aspects: Object.values(aspects),
    timeline,
    recurring_issues,
  };
}
