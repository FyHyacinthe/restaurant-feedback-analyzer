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

const FEATURE_THRESHOLD = 0.15;
const DATASET_THRESHOLD = 0.5;
const WARNING_THRESHOLD = 0.25;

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

  return {
    status,
    drift_score,
    threshold: DATASET_THRESHOLD,
    last_checked: new Date(Date.now() - 12 * 60000).toISOString(),
    features,
    retrain_recommended: status === 'alert',
  };
}
