const FEATURES = [
  'longueur_texte',
  'nb_mots',
  'taux_mots_inconnus',
  'part_negations',
  'score_confiance',
  'part_negatifs_predits',
  'vocabulaire_tfidf',
];

// Scores par scénario. Une variable est « en dérive » à partir de 0.15.
const SCORES = {
  ok: [0.04, 0.05, 0.06, 0.03, 0.07, 0.05, 0.08],
  warning: [0.16, 0.09, 0.18, 0.04, 0.07, 0.06, 0.1],
  alert: [0.21, 0.19, 0.34, 0.07, 0.09, 0.12, 0.29],
};

// Compléments proposés par le module monitoring/ (même forme que la vraie API)
const REFERENCE_DISTRIBUTION = { positif: 0.46, neutre: 0.2, negatif: 0.34 };
const EXTRAS = {
  ok: { dist: { positif: 0.47, neutre: 0.2, negatif: 0.33 }, accuracy: 0.89, f1: 0.87 },
  warning: { dist: { positif: 0.4, neutre: 0.2, negatif: 0.4 }, accuracy: 0.86, f1: 0.84 },
  alert: { dist: { positif: 0.3, neutre: 0.24, negatif: 0.46 }, accuracy: 0.675, f1: 0.64 },
};

const FEATURE_THRESHOLD = 0.15;
const DATASET_THRESHOLD = 0.5;
const WARNING_THRESHOLD = 0.25;
const ACCURACY_DROP_ALERT = 0.07;

export function buildDrift(scenario) {
  const key = SCORES[scenario] ? scenario : 'alert';
  const features = FEATURES.map((name, i) => ({
    name,
    score: SCORES[key][i],
    drifted: SCORES[key][i] >= FEATURE_THRESHOLD,
  }));
  // drift_score = part des variables en dérive (comme le « dataset drift » d'Evidently)
  const drift_score = Number((features.filter((f) => f.drifted).length / features.length).toFixed(2));
  const status =
    drift_score >= DATASET_THRESHOLD ? 'alert' : drift_score >= WARNING_THRESHOLD ? 'warning' : 'ok';

  const extra = EXTRAS[key];
  const drop = Number((0.9 - extra.accuracy).toFixed(3));
  const degraded = drop >= ACCURACY_DROP_ALERT;

  return {
    status,
    drift_score,
    threshold: DATASET_THRESHOLD,
    last_checked: new Date(Date.now() - 12 * 60000).toISOString(),
    features,
    retrain_recommended: status === 'alert' || degraded,
    prediction_distribution: { reference: REFERENCE_DISTRIBUTION, current: extra.dist },
    performance: {
      available: true,
      reference: { n: 300, accuracy: 0.9, f1_macro: 0.88 },
      current: { n: 120, accuracy: extra.accuracy, f1_macro: extra.f1 },
      accuracy_drop: drop,
      degraded,
    },
    sample_sizes: { reference: 600, current: 200 },
    report_url: null,
  };
}
