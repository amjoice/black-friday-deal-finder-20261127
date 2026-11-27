// Deal Lantern router: hash routes over the static deal board.
//
//   #/                              the board (search + filters + cards)
//   #/?cat=Audio&min=40&sort=score  the board, filtered (state in the URL)
//   #/deal/<id>                     one deal, with its evidence
//
// window.__shotReady is false while a page renders and true once it is
// on screen, so a screenshot script knows when to capture.

import { deals, CHECKED_AT } from './data.js';
import { boardStats, categoriesOf, filterDeals, storesOf } from './filters.js';
import { boardPage, dealPage, missingPage } from './views.js';

const app = document.getElementById('app');
const categories = categoriesOf(deals);
const stores = storesOf(deals);
const stats = boardStats(deals);

function stateFromHash() {
  const query = location.hash.split('?')[1] ?? '';
  const params = new URLSearchParams(query);
  return {
    q: params.get('q') ?? '',
    cat: params.get('cat') ?? '',
    store: params.get('store') ?? '',
    min: params.get('min') ?? '0',
    verdict: params.get('verdict') ?? '',
    sort: params.get('sort') ?? 'score',
  };
}

function hashFor(state) {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.cat) params.set('cat', state.cat);
  if (state.store) params.set('store', state.store);
  if (state.min && state.min !== '0') params.set('min', state.min);
  if (state.verdict) params.set('verdict', state.verdict);
  if (state.sort && state.sort !== 'score') params.set('sort', state.sort);
  const query = params.toString();
  return query ? `#/?${query}` : '#/';
}

function wireControls(state) {
  const go = (patch) => {
    const next = { ...state, ...patch };
    const target = hashFor(next);
    if (location.hash !== target) location.hash = target;
    else render();
  };
  const search = app.querySelector('#q');
  search.addEventListener('input', () => go({ q: search.value }));
  app.querySelector('#store').addEventListener('change', (e) => go({ store: e.target.value }));
  app.querySelector('#min').addEventListener('change', (e) => go({ min: e.target.value }));
  app.querySelector('#verdict').addEventListener('change', (e) => go({ verdict: e.target.value }));
  app.querySelector('#sort').addEventListener('change', (e) => go({ sort: e.target.value }));
  app.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => go({ cat: chip.dataset.cat }));
  });
  if (state.q) {
    search.focus();
    search.setSelectionRange(search.value.length, search.value.length);
  }
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Deal Lantern`;
    app.innerHTML = found ? dealPage(found, deals) : missingPage();
  } else {
    const state = stateFromHash();
    document.title = 'Deal Lantern — Black Friday deals, checked';
    app.innerHTML = boardPage({
      deals,
      shown: filterDeals(deals, state),
      state,
      stats,
      categories,
      stores,
      checkedAt: CHECKED_AT,
    });
    wireControls(state);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
