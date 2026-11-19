import { AlertTriangle, CheckCircle2, HelpCircle, ShieldAlert } from 'lucide-react';
import { fmtPercent } from './format';

// Niveau = icône + libellé + couleur : jamais la couleur seule
export const LEVELS = {
  ok: {
    Icon: CheckCircle2,
    badge: 'bg-positif-soft text-positif-strong border-positif/25',
    panel: 'border-positif/30 bg-positif-soft',
    text: 'text-positif-strong',
    bar: 'bg-positif',
  },
  warning: {
    Icon: AlertTriangle,
    badge: 'bg-neutre-soft text-neutre-strong border-neutre/25',
    panel: 'border-neutre/30 bg-neutre-soft',
    text: 'text-neutre-strong',
    bar: 'bg-neutre',
  },
  alert: {
    Icon: ShieldAlert,
    badge: 'bg-negatif-soft text-negatif-strong border-negatif/25',
    panel: 'border-negatif/30 bg-negatif-soft',
    text: 'text-negatif-strong',
    bar: 'bg-negatif',
  },
  unknown: {
    Icon: HelpCircle,
    badge: 'bg-page text-muted border-line',
    panel: 'border-line bg-surface',
    text: 'text-muted',
    bar: 'bg-muted',
  },
};

export const DRIFT_LABELS = {
  ok: 'Aucune dérive',
  warning: 'Dérive modérée',
  alert: 'Dérive importante',
};

export const HEALTH_LABELS = { ok: 'Opérationnel', warning: 'Dégradé', alert: 'Indisponible' };

export function healthLevel(status) {
  if (['ok', 'healthy', 'up'].includes(status)) return 'ok';
  if (['degraded', 'warning'].includes(status)) return 'warning';
  return 'alert';
}

export const FEATURE_LABELS = {
  longueur_texte: 'Longueur du texte',
  nb_mots: 'Nombre de mots',
  taux_mots_inconnus: 'Taux de mots inconnus',
  part_negations: 'Part de négations',
  nb_exclamations: "Nombre d'exclamations",
  score_confiance: 'Score de confiance',
  sentiment_predit: 'Sentiment prédit',
  part_negatifs_predits: "Part d'avis négatifs prédits",
  vocabulaire_tfidf: 'Vocabulaire (TF-IDF)',
};

export function featureLabel(name) {
  return FEATURE_LABELS[name] ?? name.charAt(0).toUpperCase() + name.slice(1).replace(/_/g, ' ');
}

export const ageHours = (iso) => (Date.now() - new Date(iso).getTime()) / 3600000;

const RANK = { ok: 0, unknown: 1, warning: 2, alert: 3 };
const COPY = {
  ok: ['Tout est normal', "L'API répond et les avis récents restent proches des données d'entraînement."],
  warning: ['À surveiller', "Un indicateur s'écarte de la normale. Aucune action immédiate n'est nécessaire."],
  alert: ['Action requise', 'Un indicateur critique dépasse son seuil.'],
  unknown: ['Monitoring incomplet', 'Certaines données de monitoring ne sont pas disponibles.'],
};

// Statut global = le pire des indicateurs disponibles
export function deriveOverall(health, drift) {
  let level = 'ok';
  const reasons = [];
  let retrain = false;
  const bump = (l) => {
    if (RANK[l] > RANK[level]) level = l;
  };

  if (health.status === 'error' || !health.data) {
    reasons.push("L'état de l'API est indisponible.");
    bump('unknown');
  } else {
    const l = healthLevel(health.data.status);
    if (l !== 'ok') {
      reasons.push(`API et modèle : ${HEALTH_LABELS[l].toLowerCase()}.`);
      bump(l);
    }
  }

  if (drift.status === 'error' || !drift.data) {
    reasons.push("L'analyse de dérive est indisponible.");
    bump('unknown');
  } else {
    const d = drift.data;
    const n = d.features.filter((f) => f.drifted).length;
    const pct = Math.round(d.drift_score * 100);
    const thr = Math.round(d.threshold * 100);
    reasons.push(
      `Dérive des données : ${n} variable${n > 1 ? 's' : ''} sur ${d.features.length} (${pct} %, seuil ${thr} %).`,
    );
    bump(LEVELS[d.status] ? d.status : 'unknown');
    if (d.performance?.available && d.performance.degraded) {
      const pts = (d.performance.accuracy_drop * 100).toFixed(1).replace('.', ',');
      reasons.push(
        `Précision en baisse de ${pts} points (${fmtPercent(d.performance.reference.accuracy)} → ${fmtPercent(d.performance.current.accuracy)}).`,
      );
      bump('alert');
    }
    retrain = Boolean(d.retrain_recommended);
  }

  return { level, title: COPY[level][0], message: COPY[level][1], reasons, retrain };
}
