// The "is it really a deal?" signal. Each deal carries a verdict judged
// from its source (see data.js); this file turns the verdict plus the
// plain discount arithmetic into a label, a one-line meaning and a
// 0–100 deal score, so the board can sort the best deals first and a
// shopper can tell a true low from an inflated "was" at a glance.

import { percentOff } from './format.js';

export const VERDICTS = {
  low: { label: 'True low', meaning: 'Lowest price the trackers have seen' },
  strong: { label: 'Strong price', meaning: 'Deep cut against a real list price' },
  routine: { label: 'Routine sale', meaning: 'A normal sale cut — fine, not special' },
  inflated: { label: 'Inflated was', meaning: 'The "was" price is rarely charged' },
};

const VERDICT_BONUS = { low: 15, strong: 8, routine: 0, inflated: -20 };

export function dealScore(deal) {
  const raw = percentOff(deal) + (VERDICT_BONUS[deal.verdict] ?? 0);
  return Math.max(5, Math.min(98, raw));
}

export function verdictLabel(deal) {
  return VERDICTS[deal.verdict]?.label ?? deal.verdict;
}

export function verdictMeaning(deal) {
  return VERDICTS[deal.verdict]?.meaning ?? '';
}
