import { SEED_REVIEWS } from './data.js';

// Stockage en mémoire : les avis analysés via /predict apparaissent aussi
// dans /reviews et /stats, comme avec la vraie API.
export const reviews = [...SEED_REVIEWS];

export function addReview(review) {
  reviews.unshift(review);
}
