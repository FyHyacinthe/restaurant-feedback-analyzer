import { describe, expect, it } from 'vitest';
import { validateDrift, validatePredict, validateStats } from './validators.js';

const invalid = (fn) => {
  try {
    fn();
  } catch (e) {
    return e;
  }
  return null;
};

const predict = {
  id: 'rev_1',
  sentiment: 'negatif',
  confidence: 0.7,
  aspects: [{ aspect: 'service', sentiment: 'negatif' }],
  explanation: { top_words: [{ word: 'attendu', weight: 0.8 }] },
  created_at: '2026-10-07T10:00:00Z',
};
const stats = {
  total: 3,
  distribution: { positif: 1, neutre: 1, negatif: 1 },
  aspects: [{ aspect: 'prix', positif: 1, negatif: 0 }],
  timeline: [{ date: '2026-10-05', positif: 1, neutre: 1, negatif: 1 }],
  recurring_issues: [],
};
const drift = {
  status: 'ok',
  drift_score: 0.1,
  threshold: 0.5,
  last_checked: '2026-10-07T10:00:00Z',
  features: [{ name: 'nb_mots', score: 0.1, drifted: false }],
  retrain_recommended: false,
};

describe('validatePredict', () => {
  it('accepte une réponse conforme', () => {
    expect(validatePredict(predict).sentiment).toBe('negatif');
  });
  it('refuse un sentiment inconnu', () => {
    expect(invalid(() => validatePredict({ ...predict, sentiment: 'super' }))).toMatchObject({
      name: 'ApiError',
      code: 'invalid',
    });
  });
  it('refuse une réponse qui n’est pas un objet', () => {
    expect(invalid(() => validatePredict(null))).toMatchObject({ code: 'invalid' });
  });
  it("ignore une explication mal formée sans rejeter l'analyse", () => {
    expect(validatePredict({ ...predict, explanation: 'oops' }).explanation).toBeUndefined();
    const out = validatePredict({
      ...predict,
      explanation: { top_words: [{ word: 'ok', weight: 0.5 }, { word: 3 }, null] },
    });
    expect(out.explanation.top_words).toEqual([{ word: 'ok', weight: 0.5 }]);
  });
});

describe('validateStats', () => {
  it('accepte une réponse conforme', () => {
    expect(validateStats(stats).total).toBe(3);
  });
  it('refuse une répartition manquante ou un total non numérique', () => {
    expect(invalid(() => validateStats({ ...stats, distribution: undefined }))).toMatchObject({ code: 'invalid' });
    expect(invalid(() => validateStats({ ...stats, total: 'beaucoup' }))).toMatchObject({ code: 'invalid' });
  });
  it('refuse une chronologie contenant un élément nul', () => {
    expect(invalid(() => validateStats({ ...stats, timeline: [null] }))).toMatchObject({ code: 'invalid' });
  });
});

describe('validateDrift', () => {
  it('accepte le contrat minimal', () => {
    const out = validateDrift(drift);
    expect(out.report_url).toBeNull();
    expect(out.performance).toBeUndefined();
  });
  it('refuse une variable dont « drifted » n’est pas un booléen', () => {
    const bad = { ...drift, features: [{ name: 'nb_mots', score: 0.1, drifted: 'oui' }] };
    expect(invalid(() => validateDrift(bad))).toMatchObject({ code: 'invalid' });
  });
  it('ignore des compléments mal formés', () => {
    const out = validateDrift({
      ...drift,
      performance: { available: true, reference: {} },
      prediction_distribution: 'x',
    });
    expect(out.performance).toBeUndefined();
    expect(out.prediction_distribution).toBeUndefined();
  });
});
