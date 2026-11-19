// Options de simulation, lues dans l'URL puis mémorisées pour la session :
//   ?mock_drift=ok|warning|alert                       scénario de dérive (défaut : alert)
//   ?mock_error=predict|reviews|stats|drift|health|all  force une erreur (off pour désactiver)
//   ?mock_delay=0                                      délai fixe en ms (défaut : 250-600 ms)
const hasWindow = typeof window !== 'undefined';

export function getOption(name, fallback) {
  if (!hasWindow) return fallback;
  try {
    const fromUrl = new URLSearchParams(window.location.search).get(name);
    if (fromUrl !== null) window.sessionStorage.setItem(name, fromUrl);
    return window.sessionStorage.getItem(name) ?? fallback;
  } catch {
    return fallback;
  }
}
