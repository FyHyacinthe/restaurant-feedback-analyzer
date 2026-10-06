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
