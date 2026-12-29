# Définition des classes de sentiment (issue #19)

## Les 3 classes du modèle de sentiment
| Classe | Définition | Exemple |
|---|---|---|
| **positif** | L'avis exprime une satisfaction ; aucun défaut majeur n'est signalé. | « Le service était super et les plats délicieux. » |
| **négatif** | L'avis exprime une insatisfaction ; aucun point fort n'est signalé. | « C'est très cher et pas très bon. » |
| **neutre** | Constat factuel ou avis sans émotion marquée. | « Nous avons pris le menu du jour. » |

## La classe « mixte » (décision)
Un avis qui contient à la fois du positif et du négatif (« plats excellents mais service lent ») est étiqueté **mixte**.
- Elle est **conservée dans les fichiers** (train / val / test) car elle est utile pour l'analyse par aspect.
- Le **modèle à 3 classes l'exclut** (`sentiment != "mixte"`), comme le prévoit le cahier des charges.
- Décision à confirmer avec M2 (modèle) et M3 (analyse par aspect).

## Comment le sentiment global est obtenu
Il est **dérivé** des polarités des aspects (source SemEval ABSA) : tous positifs → positif ; tous négatifs → négatif ; tous neutres → neutre ; polarités différentes → mixte. Il n'est pas annoté à la main : voir les limites dans `dataset_card.md`.

## Les 5 aspects
`nourriture`, `service`, `prix`, `ambiance`, `général`. Un avis peut en avoir plusieurs ; chaque aspect a sa propre polarité (colonnes `aspect_*`).
Non couverts : temps d'attente, propreté.
