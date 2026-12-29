"""Prépare le dossier d'un Space Hugging Face à partir du dépôt.

Usage (depuis la racine du dépôt, avec n'importe quel Python 3) :

    python deploy/preparer_space.py CHEMIN_DU_SPACE

CHEMIN_DU_SPACE est le dossier du Space cloné avec git (voir deploy/HUGGINGFACE.md).
Le script ne copie QUE ce qui est nécessaire à l'application : pas de données,
pas de notebooks, pas de tests. Il ne supprime rien : il écrase seulement les
fichiers qu'il gère.
"""
import shutil
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[1]

# (source dans le dépôt, destination dans le Space)
DOSSIERS = [
    ("ml/src", "ml/src"),
    ("ml/models", "ml/models"),
    ("backend/app", "backend/app"),
    ("frontend", "frontend"),
]
FICHIERS = [("backend/requirements.txt", "backend/requirements.txt")]
IGNORER = shutil.ignore_patterns("__pycache__", "*.pyc", ".pytest_cache", "*.jsonl")

README = """---
title: Restaurant Feedback Analyzer
emoji: 🍽️
colorFrom: purple
colorTo: blue
sdk: docker
app_port: 7860
pinned: false
---

# Restaurant Feedback Analyzer

Analyse d'avis de restaurant en français : sentiment (positif, négatif, neutre),
sujets abordés (nourriture, service, prix, ambiance, général), mots qui ont pesé
dans la décision, et suivi de la dérive des données.

Projet de groupe, Master 1 Intelligence Artificielle, ENI Madagascar.

- Interface : page d'accueil de ce Space
- Documentation de l'API : `/docs`
- Santé du service : `/health`
"""


def main() -> int:
    if len(sys.argv) != 2:
        print(__doc__)
        return 1
    cible = Path(sys.argv[1]).resolve()
    if not cible.is_dir():
        print(f"Dossier introuvable : {cible}\nClonez d'abord le Space (voir deploy/HUGGINGFACE.md).")
        return 1
    if cible == RACINE or RACINE in cible.parents:
        print("Le Space doit être cloné EN DEHORS du dépôt du projet (deux dépôts git ne s'imbriquent pas).")
        return 1

    for src, dst in DOSSIERS:
        s = RACINE / src
        if not s.is_dir():
            print(f"Manquant : {src}")
            return 1
        shutil.copytree(s, cible / dst, dirs_exist_ok=True, ignore=IGNORER)
    for src, dst in FICHIERS:
        (cible / dst).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(RACINE / src, cible / dst)

    # Dockerfile à la racine du Space (Hugging Face l'exige), port 7860
    dockerfile = (RACINE / "backend" / "Dockerfile").read_text(encoding="utf-8")
    dockerfile = dockerfile.replace("PORT=8000", "PORT=7860").replace("EXPOSE 8000", "EXPOSE 7860")
    (cible / "Dockerfile").write_text(dockerfile, encoding="utf-8")
    (cible / "README.md").write_text(README, encoding="utf-8")
    (cible / ".gitignore").write_text("__pycache__/\n*.pyc\nbackend/logs/\n*.jsonl\n", encoding="utf-8")

    if not (cible / "ml" / "models" / "model.pkl").exists():
        print("Attention : ml/models/model.pkl est absent. Entraînez le modèle (notebook 06) avant de continuer.")
        return 1
    print(f"Space prêt dans : {cible}")
    print("Étape suivante : cd dans ce dossier, puis git add . / git commit / git push")
    return 0


if __name__ == "__main__":
    sys.exit(main())
