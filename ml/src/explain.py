"""Explicabilité (rôle M3) : pourquoi le modèle prédit cette classe ?

Le modèle de sentiment est une régression logistique sur TF-IDF : c'est un modèle linéaire, donc
l'explication est EXACTE (pas une approximation) :
    score(classe) = biais + somme sur les termes de [ valeur TF-IDF du terme x coefficient du terme ]
La « contribution » d'un terme est le produit valeur x coefficient : positive, elle pousse vers la classe ;
négative, elle en éloigne.

    from src.explain import expliquer, termes_importants
    expliquer("Le service était lent et les plats froids")
"""
from src.predict import _charger
from src.preprocessing import nettoyer


def _modele_lineaire():
    s, _ = _charger()
    if not hasattr(s["model"], "coef_"):
        raise TypeError("Cette explication exige un modèle linéaire (régression logistique, SVM linéaire).")
    return s["vectorizer"], s["model"]


def expliquer(texte, n=5, classe=None):
    """Explique la prédiction pour un avis.

    n      : nombre de termes retournés de chaque côté (pour / contre)
    classe : classe à expliquer ; par défaut, la classe prédite
    """
    propre = nettoyer(texte)
    if not propre:
        raise ValueError("Avis vide après nettoyage")
    vec, model = _modele_lineaire()
    classes = list(model.classes_)

    X = vec.transform([propre])
    scores = model.decision_function(X)[0]
    proba = model.predict_proba(X)[0]
    predite = classes[int(proba.argmax())]
    cible = classe or predite
    k = classes.index(cible)

    termes = vec.get_feature_names_out()
    X = X.tocoo()
    contributions = sorted(
        ((termes[j], float(v * model.coef_[k, j])) for j, v in zip(X.col, X.data)),
        key=lambda t: t[1], reverse=True,
    )
    pour = [{"terme": t, "contribution": round(c, 4)} for t, c in contributions if c > 0][:n]
    contre = [{"terme": t, "contribution": round(c, 4)} for t, c in reversed(contributions) if c < 0][:n]

    connus = set(termes)
    ignores = [m for m in dict.fromkeys(propre.split()) if m not in connus]
    return {
        "sentiment": predite,
        "classe_expliquee": cible,
        "probabilites": {c: round(float(p), 4) for c, p in zip(classes, proba)},
        "pour": pour,
        "contre": contre,
        "biais": round(float(model.intercept_[k]), 4),
        "somme_contributions": round(sum(c for _, c in contributions), 4),
        "score_modele": round(float(scores[k]), 4),
        "mots_ignores": ignores,       # mots que le modèle ne connaît pas (absents du vocabulaire)
    }


def termes_importants(classe, n=15):
    """Termes qui caractérisent le plus une classe (vue globale)."""
    vec, model = _modele_lineaire()
    k = list(model.classes_).index(classe)
    termes = vec.get_feature_names_out()
    ordre = model.coef_[k].argsort()[::-1]
    return {
        "pour": [(termes[i], round(float(model.coef_[k, i]), 3)) for i in ordre[:n]],
        "contre": [(termes[i], round(float(model.coef_[k, i]), 3)) for i in ordre[::-1][:n]],
    }
