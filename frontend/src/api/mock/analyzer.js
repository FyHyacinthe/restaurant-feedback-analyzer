// Analyseur factice à base de mots-clés : donne un résultat plausible
// pour n'importe quel texte saisi, en attendant la vraie API.

const ASPECT_STEMS = {
  nourriture: ['nourriture', 'plat', 'cuisine', 'assiette', 'viande', 'poisson', 'dessert', 'entree', 'gout', 'saveur', 'repas', 'chef', 'cuit'],
  service: ['service', 'serveu', 'personnel', 'equipe', 'accueil', 'patron', 'sourire', 'souria'],
  temps_attente: ['attente', 'attend', 'lent', 'rapide', 'rapidement', 'minute', 'interminable', 'retard', 'vite', 'temps'],
  prix: ['prix', 'cher', 'tarif', 'addition', 'cout', 'abordable', 'rapport qualite', 'facture'],
  ambiance: ['ambiance', 'cadre', 'decor', 'musique', 'bruit', 'bruyant', 'terrasse', 'salle', 'atmosphere', 'calme', 'lumiere', 'convivial'],
  proprete: ['propre', 'sale', 'sanitaire', 'hygiene', 'nettoy', 'collant', 'tache', 'toilette'],
  menu: ['menu', 'carte', 'choix', 'vegetarien', 'option'],
  portions: ['portion', 'quantite', 'copieu', 'genereu', 'petit', 'minuscule'],
};

const POS = new Set(
  'excellent excellente excellents excellentes delicieux delicieuse delicieuses savoureux savoureuse savoureuses parfait parfaite parfaits super genial geniale bon bonne bons bonnes agreable agreables chaleureux chaleureuse impeccable rapide rapides rapidement vite efficace attentionne attentionnee attentif attentive souriant souriante accueillant accueillante genereux genereuse genereuses copieux copieuse copieuses frais fraiche fraiches raisonnable raisonnables abordable abordables propre propres calme soigne soignee remarquable sympa convivial conviviale goutu goutus top ravi ravie recommande merveilleux fine'.split(' '),
);

const NEG = new Set(
  'decevant decevante decu decue deception mauvais mauvaise mauvaises froid froide froids tiede tiedes sale sales cher chere chers cheres excessif excessifs excessive excessives trop lent lente lents long longue longues interminable desagreable desagreables bruyant bruyante insipide fade petit petite petits petites minuscule minuscules limite limitee limites attente attendu attendre attendons retard erreur horrible nul nulle catastrophe eviter debordee deborde tachee tache collant collante'.split(' '),
);

const NEGATORS = new Set(['pas', 'jamais', 'aucun', 'ni']);

const norm = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, ' ');

const tokenize = (s) => s.split(/[^a-z0-9]+/).filter(Boolean);

function clauseScore(tokens) {
  let score = 0;
  tokens.forEach((t, i) => {
    let v = POS.has(t) ? 1 : NEG.has(t) ? -1 : 0;
    if (!v) return;
    if (tokens.slice(Math.max(0, i - 2), i).some((p) => NEGATORS.has(p))) v = -v;
    score += v;
  });
  return score;
}

export function analyze(text, rating) {
  const clauses = norm(text).split(/[.!?;,\n]| mais | et | alors que | sauf /);
  const scores = new Map();

  for (const clause of clauses) {
    const tokens = tokenize(clause);
    if (!tokens.length) continue;
    const score = clauseScore(tokens);
    for (const [aspect, stems] of Object.entries(ASPECT_STEMS)) {
      const found = stems.some((s) => tokens.some((t) => t.startsWith(s)) || clause.includes(s + ' '));
      if (found) scores.set(aspect, (scores.get(aspect) ?? 0) + score);
    }
  }

  const aspects = [];
  for (const [aspect, score] of scores) {
    if (score > 0) aspects.push({ aspect, sentiment: 'positif' });
    else if (score < 0) aspects.push({ aspect, sentiment: 'negatif' });
    else if (rating >= 4) aspects.push({ aspect, sentiment: 'positif' });
    else if (rating <= 2) aspects.push({ aspect, sentiment: 'negatif' });
  }

  const pos = aspects.filter((a) => a.sentiment === 'positif').length;
  const neg = aspects.length - pos;
  const total = pos - neg + (rating ? (rating - 3) * 0.5 : 0);
  const sentiment = total > 0.5 ? 'positif' : total < -0.5 ? 'negatif' : 'neutre';
  const confidence = aspects.length
    ? Number(Math.min(0.95, 0.6 + Math.abs(total) * 0.1).toFixed(2))
    : 0.5;

  // Explication : poids > 0 = pousse vers le sentiment prédit, < 0 = s'y oppose
  const seen = new Set();
  const top_words = [];
  for (const raw of text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)) {
    const n = norm(raw);
    const polarity = POS.has(n) ? 1 : NEG.has(n) ? -1 : 0;
    if (!polarity || seen.has(n)) continue;
    seen.add(n);
    const magnitude = 0.3 + ((n.length * 7) % 50) / 100;
    const sign = sentiment === 'positif' ? polarity : sentiment === 'negatif' ? -polarity : 1;
    top_words.push({ word: raw, weight: Number((sign * magnitude).toFixed(2)) });
  }
  top_words.sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight));

  return { sentiment, confidence, aspects, top_words: top_words.slice(0, 6) };
}
