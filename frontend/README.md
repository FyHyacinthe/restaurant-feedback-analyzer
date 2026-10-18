# Restaurant Feedback Analyzer : frontend

Interface web du projet AI Restaurant Feedback Analyzer : analyse d'un avis, tableau de bord,
liste des avis et monitoring du modèle. Stack : React 18, Vite, Tailwind CSS 3.4, React Router 6,
Recharts, lucide-react, Vitest + React Testing Library.

## Pages

| Route | Rôle | API utilisée |
|---|---|---|
| `/` | Analyser un avis (sentiment global, aspects, explication) | `POST /api/predict` |
| `/dashboard` | Indicateurs, répartition, aspects, évolution, problèmes récurrents | `GET /api/stats` |
| `/avis` | Avis analysés : filtres, recherche, tri, pagination | `GET /api/reviews` |
| `/monitoring` | Santé du service, dérive des données, rapport Evidently | `GET /api/monitoring/health`, `/drift` |

Le contrat complet des routes est dans [`docs/contrat-api.md`](docs/contrat-api.md).

## Démarrer

Prérequis : Node.js 20.19 ou plus récent.

    cd frontend
    npm install
    cp .env.example .env.local
    npm run dev

L'application s'ouvre sur http://localhost:5173. Avec `VITE_USE_MOCK=true` (valeur par défaut de
`.env.example`), toutes les données sont simulées : aucune API n'est nécessaire.

Pour utiliser la vraie API, mettre `VITE_USE_MOCK=false` dans `.env.local` et lancer l'API sur le
port 8000 : le proxy de `vite.config.js` envoie `/api` vers `http://localhost:8000`.

## Options des mocks

Elles s'ajoutent à l'adresse (par exemple `/monitoring?mock_drift=ok`) et restent actives pour
l'onglet. `off` les désactive.

| Option | Valeurs | Effet |
|---|---|---|
| `mock_drift` | `ok`, `warning`, `alert` (défaut) | Scénario de dérive |
| `mock_health` | `ok` (défaut), `degraded`, `down` | État de santé |
| `mock_error` | `predict`, `reviews`, `stats`, `drift`, `health`, `all`, `off` | Force une erreur sur une route |
| `mock_empty` | `on`, `off` | Dashboard sans aucun avis |
| `mock_delay` | millisecondes | Délai réseau simulé (défaut : 250 à 600 ms) |

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production dans `dist/` |
| `npm run lint` | ESLint |
| `npm test` | Tests (Vitest) |
| `npm run test:watch` | Tests en continu |

## Structure

    src/
      api/          client.js (appels), validators.js (forme des réponses), errors.js, mock/
      components/   ui/ (composants de base), layout/, analyser/, dashboard/, avis/, monitoring/
      pages/        une page par route
      hooks/        useFetch, useAnalyze, useDocumentTitle
      lib/          formats, libellés de sentiment, options, utilitaires de graphiques
      test/         configuration des tests
    docs/           contrat d'API, avis d'exemple

## Design

- Palette bleu et blanc, jetons dans `tailwind.config.js`. Police IBM Plex Sans, chiffres tabulaires.
- Bordures de 1 px, coins de 6 à 8 px, animations de 200 ms au plus (`prefers-reduced-motion` respecté).
- Le sentiment n'est jamais indiqué par la couleur seule : icône + libellé, et motifs dans les graphiques
  (plein pour positif, hachures pour neutre, pointillés pour négatif).
- Responsive en priorité : barre d'onglets en bas sur mobile, tableau des avis en cartes sous 1024 px.

## Gestion des erreurs

Toute erreur du client est une `ApiError` avec un message en français, affichée avec un bouton « Réessayer ».

| Code | Cause |
|---|---|
| `network` | serveur injoignable |
| `timeout` | pas de réponse en 15 secondes |
| `http` | statut d'erreur (le champ `detail` du serveur est affiché s'il existe) |
| `invalid` | réponse non JSON ou de forme inattendue |
| `unknown` | erreur imprévue |

## Production

`npm run build` utilise `.env.production` (`VITE_USE_MOCK=false`) : aucun mock n'est embarqué.
`dist/` est servi par FastAPI, dans le même conteneur que l'API (port 7860 sur Hugging Face), avec
un repli vers `index.html` pour les routes React. Les adresses de l'application sont toutes relatives
(`/api/...`). Le code du repli est dans `docs/contrat-api.md` et dans `monitoring/dev_server.py`.
