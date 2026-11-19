const CODES = {
  n: 'nourriture',
  s: 'service',
  a: 'temps_attente',
  p: 'prix',
  m: 'ambiance',
  h: 'proprete',
  c: 'menu',
  q: 'portions',
};

export const ASPECT_KEYS = Object.values(CODES);

// [jours écoulés, note, sentiment, aspects (code + ou -), texte]
const RAW = [
  [0, 2, 'negatif', 'n+ a- s-', "La nourriture était excellente, mais nous avons attendu 50 minutes avant d'être servis et le serveur n'était pas très accueillant."],
  [0, 5, 'positif', 'n+ m+', "Un vrai coup de cœur. Les plats sont savoureux et la salle est chaleureuse, on s'y sent bien."],
  [1, 3, 'neutre', 'n+ p-', "Cuisine correcte, sans plus. Les prix sont un peu élevés pour ce que c'est."],
  [1, 1, 'negatif', 'n- a- s-', "Une heure d'attente pour un plat froid et personne pour s'excuser. Nous ne reviendrons pas."],
  [2, 4, 'positif', 's+ n+', 'Service impeccable et plats délicieux. Le personnel est attentionné et souriant.'],
  [2, 2, 'negatif', 'h- m-', 'Table collante, sanitaires sales et beaucoup de bruit. Ambiance décevante.'],
  [3, 5, 'positif', 'q+ p+ n+', "Portions généreuses et addition raisonnable. Le plat du jour était parfait."],
  [3, 3, 'neutre', 'c+ q-', 'Un menu varié avec de bonnes idées, mais les portions sont vraiment petites.'],
  [4, 1, 'negatif', 'a- s-', "Réservation faite pour 20h, installés à 20h45. Le personnel débordé et désagréable."],
  [4, 4, 'positif', 'm+ n+', 'Cadre agréable, lumière douce et cuisine soignée. Parfait pour un dîner à deux.'],
  [5, 2, 'negatif', 'p- q-', "Beaucoup trop cher pour des portions aussi petites. Le rapport qualité-prix n'y est pas."],
  [6, 5, 'positif', 's+ n+ a+', "Service rapide et souriant, plats servis chauds. Excellent déjeuner d'affaires."],
  [6, 3, 'neutre', 'n+ m-', 'Les plats étaient bons mais la musique beaucoup trop forte pour discuter.'],
  [7, 1, 'negatif', 'n- h-', 'Viande trop cuite, assiette mal lavée. Une déception complète.'],
  [8, 4, 'positif', 'c+ p+', 'Carte courte mais bien pensée, et le menu midi à prix doux est une très bonne affaire.'],
  [9, 2, 'negatif', 'a- c-', "Beaucoup d'attente et la moitié des plats de la carte n'étaient plus disponibles."],
  [10, 5, 'positif', 'n+ s+', "Le meilleur restaurant du quartier. Le chef est venu saluer les tables, accueil remarquable."],
  [11, 3, 'neutre', 'm+ s-', 'Belle terrasse, mais le service manque de coordination : on a dû relancer deux fois.'],
  [12, 4, 'positif', 'q+ n+', 'Assiettes copieuses et très goûteuses, on est reparti rassasiés.'],
  [13, 1, 'negatif', 's- p-', "Serveuse froide et erreur sur l'addition, corrigée à contrecœur. Tarifs excessifs."],
  [14, 5, 'positif', 'h+ m+ s+', "Salle impeccable, accueil chaleureux. On voit que l'établissement est tenu avec soin."],
  [15, 3, 'neutre', 'p+ n-', 'Prix très corrects, mais le poisson manquait de goût.'],
  [16, 2, 'negatif', 'a- n-', 'Plats arrivés tièdes après une longue attente en cuisine.'],
  [17, 4, 'positif', 'n+ a+', 'Service efficace, entrée et plat enchaînés sans temps mort. Cuisine fraîche.'],
  [18, 5, 'positif', 'n+ p+', 'Excellent rapport qualité-prix, les produits sont frais et bien préparés.'],
  [19, 3, 'neutre', 'c- n+', 'Peu de choix végétarien sur la carte, mais ce que nous avons goûté était bon.'],
  [20, 1, 'negatif', 'h-', 'Nappe tachée et verres sales. Impossible de manger tranquillement.'],
  [21, 4, 'positif', 's+ m+', 'Équipe attentive et décor soigné. Une soirée très agréable.'],
  [22, 2, 'negatif', 'a- q-', 'Attente interminable pour une assiette minuscule.'],
  [23, 5, 'positif', 'n+ q+ p+', 'Généreux, savoureux et abordable. Nous reviendrons sans hésiter.'],
  [25, 3, 'neutre', 'n+ a-', 'Bon repas, mais le dessert a mis trop de temps à arriver.'],
  [26, 4, 'positif', 'm+ s+', "Ambiance conviviale, serveurs à l'écoute. Très bon moment en famille."],
  [28, 2, 'negatif', 'p- n-', 'Tarifs en hausse et qualité en baisse. Dommage.'],
  [29, 5, 'positif', 'n+ c+', 'Une carte originale avec des plats de saison. Chaque assiette était une belle surprise.'],
  [31, 3, 'neutre', 'q+ m-', 'Portions généreuses, mais la salle est très bruyante le samedi soir.'],
  [33, 4, 'positif', 's+ a+', "Très bon accueil, table prête à l'heure et plats servis rapidement."],
  [35, 1, 'negatif', 's- n-', 'Accueil désagréable et cuisine sans saveur. À éviter.'],
  [37, 5, 'positif', 'n+ s+ m+', 'Repas parfait du début à la fin : cuisine, service, cadre, tout y était.'],
  [40, 4, 'positif', 'p+ q+', 'Menu du jour copieux pour un prix raisonnable. Je recommande.'],
  [43, 3, 'neutre', 'h+ s-', 'Restaurant propre et bien tenu, mais service un peu lent ce soir-là.'],
  [46, 5, 'positif', 'n+ h+', 'Cuisine fine, cuisine ouverte très propre : ça donne confiance.'],
  [49, 4, 'positif', 'n+ m+', 'Belle découverte, plats goûteux dans un cadre calme.'],
  [52, 2, 'negatif', 'c- p-', 'Carte trop limitée pour ce niveau de prix.'],
  [55, 5, 'positif', 's+ n+', "Accueil et cuisine au top, merci à toute l'équipe !"],
];

function parseAspects(spec) {
  return spec.split(' ').map((tok) => ({
    aspect: CODES[tok[0]],
    sentiment: tok[1] === '+' ? 'positif' : 'negatif',
  }));
}

function createdAt(daysAgo, i) {
  if (daysAgo === 0) return new Date(Date.now() - (i + 1) * 47 * 60000).toISOString();
  const t = new Date();
  t.setUTCHours(11 + ((i * 5) % 11), (i * 13) % 60, 0, 0);
  t.setUTCDate(t.getUTCDate() - daysAgo);
  return t.toISOString();
}

export const SEED_REVIEWS = RAW.map(([daysAgo, rating, sentiment, spec, text], i) => ({
  id: `rev_${String(RAW.length - i).padStart(3, '0')}`,
  text,
  rating,
  sentiment,
  confidence: Number((0.62 + ((i * 37) % 35) / 100).toFixed(2)),
  aspects: parseAspects(spec),
  created_at: createdAt(daysAgo, i),
})).sort((a, b) => b.created_at.localeCompare(a.created_at));
