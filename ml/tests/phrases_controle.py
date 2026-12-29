"""Phrases de contrôle écrites à la main (sans lien avec le dataset), claires et sans ambiguïté.
Elles servent à vérifier qu'un modèle entraîné fonctionne vraiment (pas une phrase isolée : un taux global)."""

POSITIVES = [
    "Excellent restaurant, les plats sont délicieux et le service est super !",
    "Une ambiance magnifique, on a adoré !",
    "Le personnel est très sympathique et la nourriture est excellente.",
    "Un repas parfait, je recommande vivement cet endroit.",
    "Les desserts sont fantastiques et le cadre est charmant.",
    "Super soirée, tout était délicieux, nous reviendrons avec plaisir.",
    "Très bon rapport qualité prix, les portions sont généreuses.",
    "Le serveur était adorable et très attentionné.",
    "Une cuisine raffinée et un accueil chaleureux, c'était parfait.",
    "Meilleur restaurant de la ville, les pizzas sont incroyables.",
    "Nous avons passé un excellent moment, le service était impeccable.",
    "Quel régal ! Les plats étaient savoureux et bien présentés.",
]
NEGATIVES = [
    "Service horrible, nourriture immangeable et prix trop élevés. N'y allez pas.",
    "Ce n'est pas bon du tout, trop cher.",
    "C'est beaucoup trop cher et pas bon du tout.",
    "Une très mauvaise expérience, je ne reviendrai jamais.",
    "Le serveur était désagréable et les plats étaient mauvais.",
    "Nourriture décevante, service nul, une vraie déception.",
    "Ce restaurant est surfait, les prix sont scandaleux pour la qualité.",
    "Les plats étaient froids et sans goût, vraiment dommage.",
    "Le pire repas de ma vie, je déconseille fortement.",
    "Accueil exécrable et nourriture médiocre, à éviter absolument.",
    "Trop bruyant, trop cher, et le service est insupportable.",
    "Une catastrophe : le plat était immangeable et le personnel impoli.",
]
PHRASES = [(t, "positif") for t in POSITIVES] + [(t, "négatif") for t in NEGATIVES]
