// Filtering and sorting for the deal board: pure functions over the
// deal list, driven by the state in the address bar (hash query), so a
// filtered view can be linked, bookmarked and screenshotted as-is.

import { percentOff } from './format.js';
import { dealScore } from './verdict.js';

export const SORTS = {
  score: { label: 'Best deal score', compare: (a, b) => dealScore(b) - dealScore(a) },
  discount: { label: 'Biggest % off', compare: (a, b) => percentOff(b) - percentOff(a) },
  'price-asc': { label: 'Lowest price', compare: (a, b) => a.price - b.price },
  'price-desc': { label: 'Highest price', compare: (a, b) => b.price - a.price },
  saving: { label: 'Biggest $ saving', compare: (a, b) => (b.was - b.price) - (a.was - a.price) },
};

export function categoriesOf(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function storesOf(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

export function filterDeals(deals, state) {
  const q = (state.q ?? '').trim().toLowerCase();
  const min = Number(state.min ?? 0) || 0;
  const shown = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (state.verdict && d.verdict !== state.verdict) return false;
    if (percentOff(d) < min) return false;
    return true;
  });
  const sort = SORTS[state.sort] ?? SORTS.score;
  return shown.sort(sort.compare);
}

export function boardStats(deals) {
  const credible = deals.filter((d) => d.verdict !== 'inflated').map(percentOff);
  return {
    count: deals.length,
    stores: storesOf(deals).length,
    categories: categoriesOf(deals).length,
    maxOff: Math.max(...credible),
    trueLows: deals.filter((d) => d.verdict === 'low').length,
  };
}
