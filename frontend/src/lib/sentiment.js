import { Frown, Meh, Smile, ThumbsDown, ThumbsUp } from 'lucide-react';

// Sentiment global : 3 classes
export const SENTIMENTS = {
  positif: {
    label: 'Positif',
    Icon: Smile,
    cls: 'bg-positif-soft text-positif-strong border-positif/25',
  },
  neutre: {
    label: 'Neutre',
    Icon: Meh,
    cls: 'bg-neutre-soft text-neutre-strong border-neutre/25',
  },
  negatif: {
    label: 'Négatif',
    Icon: Frown,
    cls: 'bg-negatif-soft text-negatif-strong border-negatif/25',
  },
};

// Sentiment par aspect : 2 classes seulement (pas de neutre)
export const ASPECT_SENTIMENTS = {
  positif: {
    label: 'Positif',
    Icon: ThumbsUp,
    cls: 'bg-positif-soft text-positif-strong border-positif/25',
  },
  negatif: {
    label: 'Négatif',
    Icon: ThumbsDown,
    cls: 'bg-negatif-soft text-negatif-strong border-negatif/25',
  },
};

export const ASPECT_LABELS = {
  nourriture: 'Nourriture',
  service: 'Service',
  temps_attente: "Temps d'attente",
  prix: 'Prix',
  ambiance: 'Ambiance',
  proprete: 'Propreté',
  menu: 'Menu',
  portions: 'Portions',
};

export function aspectLabel(key) {
  return ASPECT_LABELS[key] ?? key;
}
