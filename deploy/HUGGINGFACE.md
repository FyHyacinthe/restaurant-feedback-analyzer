# Héberger l'application sur Hugging Face Spaces

Résultat : une adresse publique du type `https://VOTRE-NOM-restaurant-feedback-analyzer.hf.space`
qui affiche l'interface web, avec l'API derrière (`/docs`, `/health`, `/predict`...).

Un seul conteneur Docker fait tout : FastAPI sert l'API **et** l'interface (dossier `frontend/`).

## Principe à retenir

Un Space est **un dépôt git à part**, chez Hugging Face. Vous avez donc deux dépôts :

| Dépôt | Où | Contient |
|---|---|---|
| Le projet | GitHub | tout : données, notebooks, tests, code |
| Le Space | Hugging Face | seulement ce qui fait tourner l'application |

Le script `deploy/preparer_space.py` copie du premier vers le second ce qui est nécessaire.
Le Space doit être cloné **en dehors** du dossier du projet.

## Étape 1. Compte et jeton

1. Créer un compte sur https://huggingface.co.
2. Settings > Access Tokens > Create new token, type **Write**. Copier le jeton (il ne s'affiche qu'une fois).
3. Ne jamais le mettre dans un fichier du projet ni sur GitHub.

## Étape 2. Créer le Space

1. https://huggingface.co/new-space
2. Space name : `restaurant-feedback-analyzer`
3. SDK : **Docker**, modèle **Blank**
4. Hardware : **CPU basic (gratuit)**
5. Visibilité : Public (le jury peut ouvrir le lien) ou Private
6. Create Space

## Étape 3. Cloner le Space (PowerShell)

Depuis le dossier qui contient `restaurant-feedback-analyzer` (donc **un cran au-dessus** du projet) :

```powershell
git clone https://huggingface.co/spaces/VOTRE-NOM-HF/restaurant-feedback-analyzer restaurant-space
```

Git demande un identifiant : votre nom d'utilisateur Hugging Face. Mot de passe : **le jeton**.

## Étape 4. Remplir le Space

Depuis la racine du projet :

```powershell
cd restaurant-feedback-analyzer
python deploy\preparer_space.py ..\restaurant-space
```

Le script affiche `Space prêt dans : ...`. Il ajoute le `Dockerfile`, le `README.md` (avec l'en-tête que
Hugging Face lit : `sdk: docker`, `app_port: 7860`), le code, les modèles et l'interface.

## Étape 5. Envoyer

```powershell
cd ..\restaurant-space
git add .
git commit -m "Déploiement initial"
git push
```

## Étape 6. Suivre la construction

Sur la page du Space, onglet **Logs** puis **Build** : la construction de l'image dure 2 à 5 minutes.
Quand l'état passe à **Running**, l'interface s'affiche.

Vérifications rapides :
- `.../health` répond `{"statut":"ok","modeles_charges":true}`
- la page d'accueil analyse un avis d'exemple
- `.../docs` montre la documentation de l'API

## Mettre à jour après un changement

```powershell
cd restaurant-feedback-analyzer
python deploy\preparer_space.py ..\restaurant-space
cd ..\restaurant-space
git add .
git commit -m "Mise à jour"
git push
```

Si vous réentraînez le modèle : relancer d'abord `python -m src.reference` dans `ml/` (il recalcule
les valeurs de référence du suivi), puis les commandes ci-dessus.

## Limites à connaître (et à dire à la soutenance)

- **Le journal des analyses est temporaire.** Le disque d'un Space gratuit est effacé à chaque
  redémarrage. La page « Suivi du modèle » repart donc de zéro. Pour une vraie surveillance, il faudrait
  stocker le journal ailleurs (base de données, jeu de données Hugging Face). C'est une évolution à citer.
- **Veille.** Un Space gratuit s'endort après une période sans visite. Le premier visiteur attend
  quelques dizaines de secondes le temps du réveil. Ouvrez-le quelques minutes avant une démonstration.
- **Confidentialité.** Le texte des avis n'est jamais enregistré, seulement des statistiques
  (sentiment, longueur, taux de mots inconnus). Une page publique est cependant ouverte à tous :
  n'y collez pas de données personnelles.

## Si ça ne marche pas

| Message | Cause probable |
|---|---|
| `Dockerfile not found` | le `Dockerfile` n'est pas à la racine du Space : relancer le script |
| Build fini mais « Application startup failed » | ouvrir Logs ; souvent `model.pkl` absent : lancer `python -m src.verifier` dans `ml/` |
| La page reste sur « Starting » | le port n'est pas 7860 : vérifier `app_port: 7860` dans `README.md` |
| `remote: Invalid username or password` au push | le mot de passe doit être le **jeton** (droit Write), pas le mot de passe du compte |
| `Le Space doit être cloné EN DEHORS du dépôt` | cloner le Space à côté du projet, pas dedans |
