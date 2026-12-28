# Fiche du dataset — AI Restaurant Feedback Analyzer

## Origine
- SemEval-2014 Task 4 (restaurants) et SemEval-2016 Task 5 (restaurants), avis en anglais annotés par aspect.
- 3 728 phrases dédoublonnées, puis **sous-échantillon stratifié de 1 000 phrases**, **traduites en français** (traduction faite par un modèle d'IA, non relue par un humain).
- Fichier source : `data/raw/reviews_absa_fr_1000.csv` (jamais modifié).

## Colonnes
`id`, `texte`, `sentiment` (positif / négatif / neutre / mixte), `n_aspects`, `aspect_nourriture`, `aspect_service`, `aspect_prix`, `aspect_ambiance`, `aspect_général` (polarité, vide si l'aspect n'est pas mentionné).

## Chaîne de traitement
| Étape | Notebook | Résultat |
|---|---|---|
| Exploration | `01_exploration` | statistiques, graphiques |
| Nettoyage | `02_nettoyage` | 1000 → **996** lignes (4 fragments supprimés, 0 doublon, 0 sans aspect) |
| Prétraitement + split | `03_pretraitement_split` | 1 doublon supprimé après nettoyage → **995** ; train **696** / val **149** / test **150** |
| Vectorisation | `04_vectorisation` | TF-IDF (1-2 grammes, min_df=2), vocabulaire 936 mots sur le train 3 classes |

Pour le modèle à 3 classes (sans « mixte ») : 619 train / 133 val / 133 test.

## Répartition des classes (après nettoyage)
positif 339 · négatif 320 · neutre 227 · mixte 110 — proportions identiques dans train, val et test (split stratifié, `random_state=42`).

## Limites connues
1. Texte traduit automatiquement de l'anglais : certaines tournures sont moins naturelles que de vrais avis français.
2. Le sentiment global est dérivé des aspects, pas annoté directement. Taux de désaccord mesuré sur l'échantillon relu : **à compléter** (fichier `qa_echantillon_a_relire.csv`).
3. Petit volume (≈ 1 000 phrases) : les scores seront variables ; ne pas sur-interpréter de petites différences entre modèles.
4. Phrases courtes (≈ 8 mots après nettoyage), peu représentatives d'avis longs.
5. Pas d'aspects « temps d'attente » ni « propreté ».
6. Quelques noms propres américains (« New York ») restent dans le texte.

## Reproductibilité
Graine fixe (42), mêmes fonctions de nettoyage qu'en production (`src/preprocessing.py`), tests : `python -m pytest`.
Données versionnées avec DVC ; ne **jamais** refaire le split une fois que M2 a commencé à entraîner.

## Référence pour la surveillance du drift
`data/processed/stats_reference.json` : distribution des classes, longueur moyenne (8,3 mots), taille du vocabulaire, mots les plus fréquents.
