const nf = new Intl.NumberFormat('fr-FR');
const df = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' });

export const fmtInt = (n) => nf.format(n);
export const fmtShortDate = (iso) => df.format(new Date(iso));

// Pourcentages entiers dont la somme fait exactement 100 (méthode du plus grand reste)
export function toPercents(counts) {
  const total = counts.reduce((a, b) => a + b, 0);
  if (!total) return counts.map(() => 0);
  const raw = counts.map((c) => (c / total) * 100);
  const out = raw.map(Math.floor);
  const rest = 100 - out.reduce((a, b) => a + b, 0);
  raw
    .map((r, i) => ({ i, frac: r - out[i] }))
    .sort((a, b) => b.frac - a.frac)
    .slice(0, rest)
    .forEach(({ i }) => {
      out[i] += 1;
    });
  return out;
}

const dtf = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});
export const fmtDateTime = (iso) => dtf.format(new Date(iso));

const pctf = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 1 });
export const fmtPercent = (x) => pctf.format(x);
export const fmtRatio = (x, digits = 2) => x.toFixed(digits).replace('.', ',');

const rtf = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' });
export function fmtRelative(iso) {
  const diff = (new Date(iso).getTime() - Date.now()) / 1000; // négatif = passé
  const abs = Math.abs(diff);
  if (abs < 60) return "à l'instant";
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
  return rtf.format(Math.round(diff / 86400), 'day');
}

export function fmtDuration(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d) return `${d} j ${h} h`;
  if (h) return `${h} h ${m} min`;
  return `${m} min`;
}
