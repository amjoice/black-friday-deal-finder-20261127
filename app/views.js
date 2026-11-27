// HTML builders for the two pages: the board (search, filters, deal
// cards) and one deal's page (price maths, evidence, cross-store
// comparison). Every value from the data is escaped before it lands
// in the page; store links are plain anchors out to the store.

import { checkedLabel, checkedShort, escapeHtml, money, percentOff, saving } from './format.js';
import { dealScore, verdictLabel, verdictMeaning, VERDICTS } from './verdict.js';
import { SORTS } from './filters.js';

const outIcon = '<svg class="out" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6h-2V6.4l-8.3 8.3-1.4-1.4L16.6 5H14V4zM6 6h5v2H8v8h8v-3h2v5H6V6z"/></svg>';

function scoreBar(deal) {
  const score = dealScore(deal);
  return `<span class="score" title="Deal score ${score} of 100"><span class="score-track"><span class="score-fill v-${deal.verdict}" style="width:${score}%"></span></span><span class="score-num">${score}</span></span>`;
}

export function dealCard(deal) {
  const off = percentOff(deal);
  return `<article class="card">
  <div class="card-top"><span class="pill off">${off}% off</span><span class="pill verdict v-${deal.verdict}">${escapeHtml(verdictLabel(deal))}</span></div>
  <h3 class="card-title"><a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a></h3>
  <p class="card-meta">${escapeHtml(deal.store)} · ${escapeHtml(deal.category)}</p>
  <p class="card-price"><strong>${money(deal.price)}</strong> <s>${money(deal.was)}</s> <span class="save">save ${money(saving(deal))}</span></p>
  <p class="card-score"><span class="score-label">Deal score</span>${scoreBar(deal)}</p>
  <p class="card-checked">Checked ${escapeHtml(checkedShort(deal.checked))}</p>
  <p class="card-actions"><a class="btn ghost" href="#/deal/${encodeURIComponent(deal.id)}">Why this price?</a><a class="btn solid" href="${escapeHtml(deal.url)}" rel="noopener" target="_blank">At ${escapeHtml(deal.store)} ${outIcon}</a></p>
</article>`;
}

function options(values, current, allLabel) {
  const all = `<option value=""${current === '' ? ' selected' : ''}>${escapeHtml(allLabel)}</option>`;
  return all + values.map((v) => `<option value="${escapeHtml(v)}"${v === current ? ' selected' : ''}>${escapeHtml(v)}</option>`).join('');
}

export function boardPage({ deals, shown, state, stats, categories, stores, checkedAt }) {
  const chips = ['All', ...categories].map((c) => {
    const value = c === 'All' ? '' : c;
    const active = (state.cat ?? '') === value;
    return `<button type="button" class="chip${active ? ' active' : ''}" data-cat="${escapeHtml(value)}" aria-pressed="${active}">${escapeHtml(c)}</button>`;
  }).join('');
  const verdictOptions = `<option value=""${!state.verdict ? ' selected' : ''}>Any verdict</option>` +
    Object.entries(VERDICTS).map(([key, v]) => `<option value="${key}"${state.verdict === key ? ' selected' : ''}>${escapeHtml(v.label)}</option>`).join('');
  const minOptions = [[0, 'Any discount'], [20, '20% off or more'], [40, '40% off or more'], [50, '50% off or more']]
    .map(([v, label]) => `<option value="${v}"${Number(state.min ?? 0) === v ? ' selected' : ''}>${label}</option>`).join('');
  const sortOptions = Object.entries(SORTS)
    .map(([key, s]) => `<option value="${key}"${(state.sort ?? 'score') === key ? ' selected' : ''}>${escapeHtml(s.label)}</option>`).join('');
  const cards = shown.length === 0
    ? '<p class="empty">No deal matches those filters. <a href="#/">Clear them and see the whole board</a>.</p>'
    : `<div class="grid">${shown.map(dealCard).join('')}</div>`;
  return `<section class="hero">
  <p class="eyebrow">Black Friday · Fri 27 Nov 2026 · Cyber Monday follows</p>
  <h1>Real deals, checked by hand —<br>with the maths shown.</h1>
  <p class="lede">Every price was read in a live source naming its store, then judged — true low, strong price, routine sale, or inflated &ldquo;was&rdquo;. Evidence on every card.</p>
  <ul class="stats">
    <li><strong>${stats.count}</strong><span>deals checked</span></li>
    <li><strong>${stats.stores}</strong><span>stores</span></li>
    <li><strong>${stats.maxOff}%</strong><span>deepest real cut</span></li>
    <li><strong>${stats.trueLows}</strong><span>true lows</span></li>
    <li class="stats-when"><strong>Checked</strong><span>${escapeHtml(checkedLabel(checkedAt))}</span></li>
  </ul>
</section>
<section class="controls" aria-label="Search and filters">
  <div class="search-row">
    <label class="search"><span>Search deals</span><input type="search" id="q" value="${escapeHtml(state.q ?? '')}" placeholder="Try &quot;AirPods&quot;, &quot;TV&quot;, &quot;mixer&quot;…" autocomplete="off"></label>
    <label class="field"><span>Store</span><select id="store">${options(stores, state.store ?? '', 'All stores')}</select></label>
    <label class="field"><span>Discount</span><select id="min">${minOptions}</select></label>
    <label class="field"><span>Verdict</span><select id="verdict">${verdictOptions}</select></label>
    <label class="field"><span>Sort</span><select id="sort">${sortOptions}</select></label>
  </div>
  <div class="chips" role="group" aria-label="Category">${chips}</div>
  <p class="count" role="status">Showing <strong>${shown.length}</strong> of ${deals.length} deals</p>
</section>
${cards}
<section class="how">
  <h2>How to read the verdict</h2>
  <div class="how-grid">
    <p><span class="pill verdict v-low">True low</span> The source calls it the lowest price seen. Buy without waiting for Cyber Monday.</p>
    <p><span class="pill verdict v-strong">Strong price</span> A deep cut against a real list price. The saving is genuine.</p>
    <p><span class="pill verdict v-routine">Routine sale</span> A normal sale cut. Fine if you need it; no rush.</p>
    <p><span class="pill verdict v-inflated">Inflated was</span> The &ldquo;was&rdquo; tag is rarely charged. Judge the sale price itself, not the %.</p>
  </div>
  <p class="fine">Prices move and stock runs out — confirm the price at the store before you pay. Each deal page names where its price was read and when.</p>
</section>`;
}

function compareTable(deal, allDeals) {
  if (!deal.group) return '';
  const rivals = allDeals.filter((d) => d.group === deal.group);
  if (rivals.length < 2) return '';
  const cheapest = Math.min(...rivals.map((d) => d.price));
  const rows = rivals.map((d) => `<tr${d.id === deal.id ? ' class="here"' : ''}>
    <td>${escapeHtml(d.store)}${d.id === deal.id ? ' (this page)' : ''}</td>
    <td>${money(d.price)}</td><td><s>${money(d.was)}</s></td><td>${percentOff(d)}% off</td>
    <td>${d.price === cheapest ? '<strong>Cheapest</strong>' : `${money(d.price - cheapest)} more`}</td>
    <td><a href="${escapeHtml(d.url)}" rel="noopener" target="_blank">View ${outIcon}</a></td></tr>`).join('');
  return `<section class="compare"><h2>Same product, other stores</h2>
  <div class="table-wrap"><table><thead><tr><th>Store</th><th>Price</th><th>Was</th><th>Off</th><th>Vs cheapest</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="fine">Checked at the same time, from the sources named on each deal page.</p></section>`;
}

export function dealPage(deal, allDeals) {
  const off = percentOff(deal);
  return `<p class="crumb"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="pill off">${off}% off</span><span class="pill verdict v-${deal.verdict}">${escapeHtml(verdictLabel(deal))}</span><span class="pill score-pill">Deal score ${dealScore(deal)}/100</span></div>
  <h1>${escapeHtml(deal.title)}</h1>
  <p class="card-meta">${escapeHtml(deal.store)} · ${escapeHtml(deal.category)}</p>
  <p class="detail-price"><strong>${money(deal.price)}</strong> <s>${money(deal.was)}</s> <span class="save">you save ${money(saving(deal))} (${off}%)</span></p>
  <p class="card-score"><span class="score-label">Deal score</span>${scoreBar(deal)}</p>
  <section class="evidence"><h2>Is it really a deal?</h2>
  <p><strong>${escapeHtml(verdictLabel(deal))} — ${escapeHtml(verdictMeaning(deal))}.</strong> ${escapeHtml(deal.note)}</p>
  ${deal.terms ? `<p class="terms">${escapeHtml(deal.terms)}.</p>` : ''}</section>
  ${compareTable(deal, allDeals)}
  <dl class="facts">
    <dt>Store</dt><dd>${escapeHtml(deal.store)}</dd>
    <dt>Category</dt><dd>${escapeHtml(deal.category)}</dd>
    <dt>Sale price</dt><dd>${money(deal.price)}</dd>
    <dt>Usual price</dt><dd>${money(deal.was)}</dd>
    <dt>Discount</dt><dd>${off}% off (save ${money(saving(deal))})</dd>
    <dt>Price checked</dt><dd>${escapeHtml(checkedLabel(deal.checked))}</dd>
    <dt>Read in</dt><dd>${escapeHtml(deal.source)}</dd>
  </dl>
  <p class="detail-actions"><a class="btn solid big" href="${escapeHtml(deal.url)}" rel="noopener" target="_blank">Find it at ${escapeHtml(deal.store)} ${outIcon}</a></p>
  <p class="fine">Confirm the price at the store before you pay — Black Friday prices move and stock runs out.</p>
</article>`;
}

export function missingPage() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
