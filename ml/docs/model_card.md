# Fiche du modèle — sentiment et aspects (rôle M2)

## Ce que fait le modèle
- **Sentiment** : positif / négatif / neutre (la classe « mixte » est exclue, voir `labels.md`).
- **Aspects** : détecte lesquels parmi nourriture, service, prix, ambiance, général sont mentionnés (un classifieur par aspect).

## Données
Train 619 (3 classes) → modèle final entraîné sur train + validation (752 avis) ; test 133 avis, évalué **une seule fois**.

## Choix du modèle (notebook 05)
Quatre modèles comparés sur le TF-IDF, validation croisée 5 plis + validation :

| Modèle | F1 macro (CV) |
|---|---|
| Régression logistique | 0,61 |
| Naive Bayes | 0,61 |
| SVM linéaire | 0,58 – 0,61 |
| Forêt aléatoire | 0,55 |

Les trois premiers sont à égalité (écart plus petit que l'écart-type entre plis, ≈ 0,02). Règle de départage fixée à l'avance : modèle le plus simple et le plus explicable → **régression logistique, C = 3**. Elle donne aussi des probabilités exploitables par l'API et des coefficients lisibles par M3 (explicabilité).

## Résultats sur le test
| | Sentiment (3 classes) |
|---|---|
| Exactitude | 0,64 |
| F1 macro | 0,64 |
| Hasard (classe majoritaire) | 0,38 |

| Aspect | F1 (test) |
|---|---|
| service | 0,86 |
| prix | 0,81 |
| nourriture | 0,74 |
| général | 0,69 |
| ambiance | 0,65 |
| **moyenne** | **0,75** |

## Limites (à dire à la soutenance)
1. **Petit jeu de données** (≈ 750 avis d'entraînement) : le sentiment est correct mais pas excellent. Un test de 133 avis donne une incertitude d'environ ± 8 points.
2. Le modèle se trompe sur des avis simples (ex. « le service était lent et les plats froids » peut être classé neutre) : TF-IDF ne comprend pas le sens, il compte des mots.
3. Les étiquettes de sentiment sont dérivées des aspects, pas annotées directement ; les textes sont traduits automatiquement.
4. Les phrases sans opinion (« nous avons réservé une table ») peuvent être classées positives.
5. Aspect « ambiance » : rappel faible (54 %), beaucoup d'avis d'ambiance ne sont pas détectés.

## Pistes d'amélioration
- Plus de données (utiliser davantage des 3 728 phrases du corpus, relues par un humain).
- Représentations plus riches (embeddings de phrase, ou modèle de langue français type CamemBERT) : souvent +10 à +15 points.
- Polarité par aspect (« service : négatif, nourriture : positif »), possible avec les colonnes `aspect_*`.

## Fichiers produits
`models/model.pkl` (vectoriseur + modèle sentiment), `models/aspects.pkl`, `models/metriques.json`, `models/metriques_aspects.csv`, `docs/matrice_confusion.png`.
Utilisation par l'API : `from src.predict import predire`.
