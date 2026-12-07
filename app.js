// Florian Solar Products — Parts Ticket Pricing App Controller

import { BOX_DIMENSIONS, CATEGORIES, DISCOUNT_PRESETS } from './catalog-data.js';
import {
  calculateCustomGlass,
  calculateQuoteTotals,
  formatCurrency,
  formatNumber,
  round2,
} from './pricing.js';
import { renderPrintableOrderHTML } from './print-template.js';
import { store } from './store.js';

const state = {
  user: null,
  settings: null,
  catalog: [],
  reps: [],
  quotes: [],
  quote: null,
  activeView: 'builder',
};

const $ = (id) => document.getElementById(id);

function todayISO() {
  const d = new Date();
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 10);
}

function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 2600);
}

function openModal(title, html, { wide = false } = {}) {
  $('modal-title').textContent = title;
  $('modal-body').innerHTML = html;
  $('modal-dialog').classList.toggle('wide', wide);
  $('modal-backdrop').classList.remove('hidden');
}

function closeModal() {
  $('modal-backdrop').classList.add('hidden');
  $('modal-body').innerHTML = '';
}

function createBlankQuote() {
  return {
    id: null,
    quoteNumber: null,
    status: 'Draft',
    quoteDate: todayISO(),
    origOrderNum: '',
    adCode: '0',
    repId: state.user?.id || state.reps[0]?.id || '',
    shipTo: {
      name: '',
      address1: '',
      address2: '',
      city: '',
      state: '',
      zip: '',
      phone: '',
      email: '',
    },
    items: [],
    discountPercent: 0,
    surchargeType: 'flat',
    surchargeValue: 0,
    taxOverride: '',
    boxCount: 1,
    boxRate: state.settings?.boxingRate ?? 75,
    freight: 0,
    estimatedLabor: 0,
    notes: '',
  };
}

// ==================== INITIALIZATION ====================

async function boot() {
  bindStaticEvents();
  renderBoxReference();
  renderDiscountPresets();

  const user = await store.init();
  state.settings = await store.getSettings();

  if (user) {
    state.user = user;
    await enterApp();
  } else {
    showLoginScreen();
  }
}

function showLoginScreen() {
  $('app-shell').classList.add('hidden');
  $('login-view').classList.remove('hidden');
  const isSupabase = store.mode === 'supabase';
  $('mode-banner').textContent = isSupabase
    ? 'Connected to Supabase Cloud (Multi-Rep Sync)'
    : 'Running in Local Mode (Browser Storage — Ready for Instant Testing)';
  $('demo-hint').classList.toggle('hidden', isSupabase);
}

async function enterApp() {
  $('login-view').classList.add('hidden');
  $('app-shell').classList.remove('hidden');

  state.settings = await store.getSettings();
  state.catalog = await store.getCatalog();
  state.reps = await store.getReps();
  state.quotes = await store.getQuotes();

  $('topbar-mode').textContent =
    store.mode === 'supabase' ? 'Supabase Cloud Sync' : 'Local Mode (Offline Ready)';
  $('user-name-label').textContent = state.user.name;
  $('user-role-badge').textContent = state.user.role;

  const isAdmin = state.user.role === 'admin';
  document.querySelectorAll('.admin-only').forEach((el) => {
    el.classList.toggle('hidden', !isAdmin);
  });

  populateCategoryDropdowns();
  populateRepDropdowns();

  state.quote = createBlankQuote();
  hydrateBuilderForm();
  renderPickerResults();
  updateCustomGlassPreview();
  renderQuotesTable();
  if (isAdmin) {
    renderCatalogManager();
    renderRepsTable();
    hydrateSettingsForm();
  }

  switchView('builder');
}

function switchView(viewName) {
  state.activeView = viewName;
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });
  document.querySelectorAll('.view').forEach((sec) => {
    sec.classList.toggle('active', sec.id === `view-${viewName}`);
  });
}

// ==================== STATIC EVENT BINDING ====================

function bindStaticEvents() {
  // Login
  $('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('login-error').classList.add('hidden');
    try {
      state.user = await store.signIn($('login-email').value, $('login-password').value);
      await enterApp();
    } catch (err) {
      $('login-error').textContent = err.message;
      $('login-error').classList.remove('hidden');
    }
  });

  document.querySelectorAll('[data-demo-email]').forEach((btn) => {
    btn.addEventListener('click', () => {
      $('login-email').value = btn.dataset.demoEmail;
      $('login-password').value = btn.dataset.demoPass;
    });
  });

  $('btn-signout').addEventListener('click', async () => {
    await store.signOut();
    state.user = null;
    showLoginScreen();
  });

  // Nav
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  // Modal close
  $('modal-close').addEventListener('click', closeModal);
  $('modal-backdrop').addEventListener('click', (e) => {
    if (e.target === $('modal-backdrop')) closeModal();
  });

  // Add item tabs
  document.querySelectorAll('.pill-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.pill-tab').forEach((t) => t.classList.remove('active'));
      document.querySelectorAll('.add-tab-panel').forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      $(`add-tab-${tab.dataset.addTab}`).classList.add('active');
    });
  });

  // Quote header & Ship-To live bindings
  const bindQuoteField = (id, fn) => {
    $(id).addEventListener('input', (e) => {
      fn(e.target.value);
      updateTotalsUI();
    });
    $(id).addEventListener('change', (e) => {
      fn(e.target.value);
      updateTotalsUI();
    });
  };

  bindQuoteField('q-status', (v) => (state.quote.status = v));
  bindQuoteField('q-date', (v) => (state.quote.quoteDate = v));
  bindQuoteField('q-orig-order', (v) => (state.quote.origOrderNum = v));
  bindQuoteField('q-ad-code', (v) => (state.quote.adCode = v));
  bindQuoteField('q-rep', (v) => (state.quote.repId = v));
  bindQuoteField('ship-name', (v) => (state.quote.shipTo.name = v));
  bindQuoteField('ship-phone', (v) => (state.quote.shipTo.phone = v));
  bindQuoteField('ship-email', (v) => (state.quote.shipTo.email = v));
  bindQuoteField('ship-addr1', (v) => (state.quote.shipTo.address1 = v));
  bindQuoteField('ship-addr2', (v) => (state.quote.shipTo.address2 = v));
  bindQuoteField('ship-city', (v) => (state.quote.shipTo.city = v));
  bindQuoteField('ship-state', (v) => (state.quote.shipTo.state = v));
  bindQuoteField('ship-zip', (v) => (state.quote.shipTo.zip = v));
  bindQuoteField('q-notes', (v) => (state.quote.notes = v));

  // Pricing controls
  $('q-discount-preset').addEventListener('change', (e) => {
    const val = Number(e.target.value) || 0;
    state.quote.discountPercent = val;
    $('q-discount-pct').value = val;
    updateTotalsUI();
  });
  bindQuoteField('q-discount-pct', (v) => {
    state.quote.discountPercent = Number(v) || 0;
  });
  bindQuoteField('q-surcharge-val', (v) => (state.quote.surchargeValue = Number(v) || 0));
  bindQuoteField('q-surcharge-type', (v) => (state.quote.surchargeType = v));
  bindQuoteField('q-tax-override', (v) => (state.quote.taxOverride = v));
  bindQuoteField('q-box-count', (v) => (state.quote.boxCount = Number(v) || 0));
  bindQuoteField('q-box-rate', (v) => (state.quote.boxRate = Number(v) || 0));
  bindQuoteField('q-freight', (v) => (state.quote.freight = Number(v) || 0));
  bindQuoteField('q-labor', (v) => (state.quote.estimatedLabor = Number(v) || 0));

  // Picker filters
  $('picker-category').addEventListener('change', renderPickerResults);
  $('picker-search').addEventListener('input', renderPickerResults);

  // Custom Glass live preview
  ['cg-length', 'cg-width', 'cg-tier', 'cg-shape'].forEach((id) => {
    $(id).addEventListener('input', updateCustomGlassPreview);
    $(id).addEventListener('change', updateCustomGlassPreview);
  });
  $('btn-add-custom-glass').addEventListener('click', addCustomGlassItem);

  // One-off item
  $('btn-add-oneoff').addEventListener('click', addOneOffItem);

  // Clear items
  $('btn-clear-items').addEventListener('click', () => {
    if (!state.quote.items.length) return;
    if (confirm('Remove all line items from this quote?')) {
      state.quote.items = [];
      renderQuoteItems();
      updateTotalsUI();
    }
  });

  // Builder action bar
  $('btn-new-quote').addEventListener('click', () => {
    state.quote = createBlankQuote();
    hydrateBuilderForm();
    showToast('Started a fresh quote');
  });
  $('btn-quotes-new').addEventListener('click', () => {
    state.quote = createBlankQuote();
    hydrateBuilderForm();
    switchView('builder');
  });
  $('btn-duplicate-quote').addEventListener('click', () => duplicateQuote(state.quote));
  $('btn-save-quote').addEventListener('click', saveCurrentQuote);
  $('btn-preview-pdf').addEventListener('click', previewCurrentQuotePDF);
  $('btn-print-pdf').addEventListener('click', () => printQuote(state.quote));

  // Quotes filters
  $('quotes-search').addEventListener('input', renderQuotesTable);
  $('quotes-status-filter').addEventListener('change', renderQuotesTable);
  $('quotes-rep-filter').addEventListener('change', renderQuotesTable);

  // Catalog Manager
  $('cat-mgr-category').addEventListener('change', renderCatalogManager);
  $('cat-mgr-search').addEventListener('input', renderCatalogManager);
  $('btn-add-part').addEventListener('click', () => openCatalogPartModal(null));
  $('btn-bulk-price').addEventListener('click', openBulkPriceModal);

  // Settings & Reps
  $('btn-add-rep').addEventListener('click', () => openRepModal(null));
  $('settings-form').addEventListener('submit', saveSettingsForm);
  $('supabase-form').addEventListener('submit', saveSupabaseForm);
}

// ==================== QUOTE BUILDER ====================

function renderBoxReference() {
  $('box-ref-list').innerHTML = BOX_DIMENSIONS.map(
    (b) => `<div class="box-ref-item"><strong>${b.name}</strong><span>${b.dims}</span></div>`
  ).join('');
}

function renderDiscountPresets() {
  const groups = ['Customer', 'Dealer', 'Warranty'];
  $('q-discount-preset').innerHTML = groups
    .map((g) => {
      const opts = DISCOUNT_PRESETS.filter((d) => d.group === g)
        .map((d) => `<option value="${d.percent}">${d.label}</option>`)
        .join('');
      return `<optgroup label="${g}">${opts}</optgroup>`;
    })
    .join('');
}

function populateCategoryDropdowns() {
  const cats = Array.from(new Set([...CATEGORIES, ...state.catalog.map((c) => c.category)]));
  const optionsHtml =
    `<option value="ALL">All Categories (${state.catalog.length})</option>` +
    cats.map((c) => `<option value="${c}">${c}</option>`).join('');
  $('picker-category').innerHTML = optionsHtml;
  $('cat-mgr-category').innerHTML = optionsHtml;
}

function populateRepDropdowns() {
  $('q-rep').innerHTML = state.reps
    .map((r) => `<option value="${r.id}">${r.name} (Ext. ${r.ext || '—'})</option>`)
    .join('');
  $('quotes-rep-filter').innerHTML =
    `<option value="ALL">All Reps</option>` +
    state.reps.map((r) => `<option value="${r.id}">${r.name}</option>`).join('');
}

function hydrateBuilderForm() {
  const q = state.quote;
  $('builder-heading').textContent = q.quoteNumber
    ? `Parts Order Quote #${q.quoteNumber}`
    : 'New Parts Order Quote';
  $('btn-duplicate-quote').classList.toggle('hidden', !q.id);

  $('q-status').value = q.status || 'Draft';
  $('q-date').value = q.quoteDate || todayISO();
  $('q-number').value = q.quoteNumber || '';
  $('q-orig-order').value = q.origOrderNum || '';
  $('q-ad-code').value = q.adCode ?? '0';
  $('q-rep').value = q.repId || state.user?.id || '';

  $('ship-name').value = q.shipTo?.name || '';
  $('ship-phone').value = q.shipTo?.phone || '';
  $('ship-email').value = q.shipTo?.email || '';
  $('ship-addr1').value = q.shipTo?.address1 || '';
  $('ship-addr2').value = q.shipTo?.address2 || '';
  $('ship-city').value = q.shipTo?.city || '';
  $('ship-state').value = q.shipTo?.state || '';
  $('ship-zip').value = q.shipTo?.zip || '';
  $('q-notes').value = q.notes || '';

  $('q-discount-pct').value = q.discountPercent || 0;
  const presetMatch = DISCOUNT_PRESETS.find((d) => d.percent === Number(q.discountPercent));
  $('q-discount-preset').value = presetMatch ? String(presetMatch.percent) : '0';

  $('q-surcharge-val').value = q.surchargeValue || 0;
  $('q-surcharge-type').value = q.surchargeType || 'flat';
  $('q-tax-override').value = q.taxOverride ?? '';
  $('q-box-count').value = q.boxCount ?? 1;
  $('q-box-rate').value = q.boxRate ?? state.settings?.boxingRate ?? 75;
  $('q-freight').value = q.freight || 0;
  $('q-labor').value = q.estimatedLabor || 0;

  renderQuoteItems();
  updateTotalsUI();
}

function renderPickerResults() {
  const cat = $('picker-category').value;
  const query = ($('picker-search').value || '').trim().toLowerCase();

  const matches = state.catalog.filter((item) => {
    if (!item.active) return false;
    if (cat !== 'ALL' && item.category !== cat) return false;
    if (query && !item.description.toLowerCase().includes(query) && !item.category.toLowerCase().includes(query)) {
      return false;
    }
    return true;
  });

  if (!matches.length) {
    $('picker-results').innerHTML = `<div class="picker-item muted">No matching parts found.</div>`;
    return;
  }

  $('picker-results').innerHTML = matches
    .slice(0, 60)
    .map(
      (item) => `
      <div class="picker-item">
        <div>
          <div class="picker-item-title">${item.description}</div>
          <div class="picker-item-meta">${item.category} • ${formatNumber(item.sqft)} sq ft • ${formatNumber(item.weight)} lbs</div>
        </div>
        <div class="picker-item-right">
          <span class="picker-price">${formatCurrency(item.price)}</span>
          <button type="button" class="btn btn-outline btn-sm" data-add-part="${item.id}">+ Add</button>
        </div>
      </div>`
    )
    .join('');

  $('picker-results').querySelectorAll('[data-add-part]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const part = state.catalog.find((p) => p.id === btn.dataset.addPart);
      if (!part) return;
      const existing = state.quote.items.find((i) => i.catalogId === part.id);
      if (existing) {
        existing.qty = Number(existing.qty) + 1;
      } else {
        state.quote.items.push({
          catalogId: part.id,
          description: part.description,
          qty: 1,
          unitPrice: part.price,
          sqft: part.sqft || 0,
          weight: part.weight || 0,
        });
      }
      renderQuoteItems();
      updateTotalsUI();
      showToast(`Added ${part.description}`);
    });
  });
}

function updateCustomGlassPreview() {
  const calc = calculateCustomGlass({
    lengthIn: $('cg-length').value,
    widthIn: $('cg-width').value,
    tier: $('cg-tier').value,
    shape: $('cg-shape').value,
    rates: state.settings?.customGlassRates,
  });
  $('cg-desc-preview').textContent = calc.description;
  $('cg-math-preview').textContent =
    `${calc.sqft} sq ft × ${formatCurrency(calc.ratePerSqFt)}/sqft` +
    (calc.shapeAddon ? ` + ${formatCurrency(calc.shapeAddon)} shape` : '') +
    ` = ${formatCurrency(calc.unitPrice)} each (est. ${calc.estimatedWeight} lbs)`;
}

function addCustomGlassItem() {
  const calc = calculateCustomGlass({
    lengthIn: $('cg-length').value,
    widthIn: $('cg-width').value,
    tier: $('cg-tier').value,
    shape: $('cg-shape').value,
    rates: state.settings?.customGlassRates,
  });
  if (calc.sqft <= 0) {
    showToast('Enter valid Length and Width in inches');
    return;
  }
  const qty = Math.max(1, Number($('cg-qty').value) || 1);
  state.quote.items.push({
    catalogId: null,
    description: calc.description,
    qty,
    unitPrice: calc.unitPrice,
    sqft: calc.sqft,
    weight: calc.estimatedWeight,
  });
  renderQuoteItems();
  updateTotalsUI();
  showToast('Added Custom Glass to quote');
}

function addOneOffItem() {
  const desc = ($('oo-desc').value || '').trim();
  if (!desc) {
    showToast('Enter a part description');
    return;
  }
  state.quote.items.push({
    catalogId: null,
    description: desc,
    qty: Math.max(1, Number($('oo-qty').value) || 1),
    unitPrice: Math.max(0, Number($('oo-price').value) || 0),
    sqft: Math.max(0, Number($('oo-sqft').value) || 0),
    weight: Math.max(0, Number($('oo-weight').value) || 0),
  });
  $('oo-desc').value = '';
  $('oo-qty').value = '1';
  $('oo-price').value = '0';
  $('oo-sqft').value = '0';
  $('oo-weight').value = '0';
  renderQuoteItems();
  updateTotalsUI();
  showToast('Added custom line item');
}

function renderQuoteItems() {
  const tbody = $('quote-items-tbody');
  const items = state.quote.items;
  $('line-item-count').textContent = items.length;

  if (!items.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="muted" style="text-align:center; padding:20px;">No parts added yet. Pick from the catalog or calculate custom glass above.</td></tr>`;
    return;
  }

  tbody.innerHTML = items
    .map((item, idx) => {
      const lineTotal = round2((Number(item.qty) || 0) * (Number(item.unitPrice) || 0));
      return `
        <tr>
          <td><input type="number" class="cell-input num" min="0" step="1" value="${item.qty}" data-idx="${idx}" data-field="qty" /></td>
          <td><input type="text" class="cell-input" value="${item.description.replace(/"/g, '&quot;')}" data-idx="${idx}" data-field="description" /></td>
          <td><input type="number" class="cell-input num" min="0" step="0.01" value="${item.sqft}" data-idx="${idx}" data-field="sqft" /></td>
          <td><input type="number" class="cell-input num" min="0" step="0.05" value="${item.weight}" data-idx="${idx}" data-field="weight" /></td>
          <td><input type="number" class="cell-input num" min="0" step="0.01" value="${item.unitPrice}" data-idx="${idx}" data-field="unitPrice" /></td>
          <td class="num" style="font-weight:700;" data-line-total="${idx}">${formatCurrency(lineTotal)}</td>
          <td><button type="button" class="btn btn-ghost btn-sm danger-text" data-remove-idx="${idx}" title="Remove">✕</button></td>
        </tr>`;
    })
    .join('');

  tbody.querySelectorAll('.cell-input').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const idx = Number(e.target.dataset.idx);
      const field = e.target.dataset.field;
      const val = field === 'description' ? e.target.value : Number(e.target.value) || 0;
      state.quote.items[idx][field] = val;
      const lineTotal = round2(
        (Number(state.quote.items[idx].qty) || 0) * (Number(state.quote.items[idx].unitPrice) || 0)
      );
      const cell = tbody.querySelector(`[data-line-total="${idx}"]`);
      if (cell) cell.textContent = formatCurrency(lineTotal);
      updateTotalsUI();
    });
  });

  tbody.querySelectorAll('[data-remove-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.quote.items.splice(Number(btn.dataset.removeIdx), 1);
      renderQuoteItems();
      updateTotalsUI();
    });
  });
}

function updateTotalsUI() {
  const t = calculateQuoteTotals(state.quote, state.settings);
  state.quote._cachedTotalShipped = t.totalShipped;

  $('sum-sqft').textContent = `${formatNumber(t.totalSqFt)} sq ft`;
  $('sum-weight').textContent = `${formatNumber(t.totalWeight)} lbs`;
  $('sum-material').textContent = formatCurrency(t.materialCost);
  $('sum-discount').textContent = `-${formatCurrency(t.discountAmount)}`;
  $('row-discount').style.opacity = t.discountAmount > 0 ? '1' : '0.5';

  if (t.taxSource === 'sc-auto') {
    $('tax-label-hint').textContent = `Sales Tax % (Auto SC: ${t.salesTaxRate}%)`;
  } else if (t.taxSource === 'override') {
    $('tax-label-hint').textContent = `Sales Tax % (Manual Override)`;
  } else {
    $('tax-label-hint').textContent = `Sales Tax % (Auto SC when State = SC)`;
  }
  $('sum-tax').textContent = t.salesTaxRate > 0 ? formatCurrency(t.salesTaxAmount) : 'N/A';

  $('sum-boxing').textContent = formatCurrency(t.boxingTotal);
  $('sum-freight').textContent = formatCurrency(t.freightTotal);
  $('sum-total-shipped').textContent = formatCurrency(t.totalShipped);
  $('sum-total-cc').textContent = formatCurrency(t.totalWithCC);
}

async function saveCurrentQuote() {
  try {
    const t = calculateQuoteTotals(state.quote, state.settings);
    state.quote._cachedTotalShipped = t.totalShipped;
    const saved = await store.saveQuote(state.quote);
    state.quote = saved;
    state.quotes = await store.getQuotes();
    hydrateBuilderForm();
    renderQuotesTable();
    showToast(`Saved Quote #${saved.quoteNumber}`);
  } catch (err) {
    showToast(`Error saving quote: ${err.message}`);
  }
}

function duplicateQuote(sourceQuote) {
  const copy = JSON.parse(JSON.stringify(sourceQuote));
  copy.id = null;
  copy.quoteNumber = null;
  copy.status = 'Draft';
  copy.quoteDate = todayISO();
  copy.repId = state.user?.id || copy.repId;
  state.quote = copy;
  hydrateBuilderForm();
  switchView('builder');
  showToast('Duplicated quote as new Draft — click Save Quote to assign a new Quote #');
}

function getRepForQuote(quote) {
  return state.reps.find((r) => r.id === quote.repId) || state.user || state.reps[0];
}

function previewCurrentQuotePDF() {
  const rep = getRepForQuote(state.quote);
  const html = renderPrintableOrderHTML(state.quote, rep, state.settings);
  openModal(
    `Parts Order Preview — Quote #${state.quote.quoteNumber || 'DRAFT'}`,
    `<div style="margin-bottom:12px; display:flex; justify-content:flex-end; gap:8px;">
      <button type="button" id="modal-print-now" class="btn btn-primary">Print / Save as PDF</button>
    </div>
    <div style="border:1px solid #dbe2de; padding:18px; background:#fff; border-radius:6px;">${html}</div>`,
    { wide: true }
  );
  $('modal-print-now').addEventListener('click', () => {
    closeModal();
    printQuote(state.quote);
  });
}

function printQuote(quote) {
  const rep = getRepForQuote(quote);
  $('print-root').innerHTML = renderPrintableOrderHTML(quote, rep, state.settings);
  window.print();
}

// ==================== SAVED QUOTES ====================

function renderQuotesTable() {
  const query = ($('quotes-search').value || '').trim().toLowerCase();
  const statusFilter = $('quotes-status-filter').value;
  const repFilter = $('quotes-rep-filter').value;

  const filtered = state.quotes.filter((q) => {
    if (statusFilter !== 'ALL' && q.status !== statusFilter) return false;
    if (repFilter !== 'ALL' && q.repId !== repFilter) return false;
    if (query) {
      const hay = `${q.quoteNumber || ''} ${q.shipTo?.name || ''} ${q.origOrderNum || ''} ${q.shipTo?.email || ''}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const tbody = $('quotes-tbody');
  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="muted" style="text-align:center; padding:24px;">No saved quotes match your filters.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map((q) => {
      const rep = getRepForQuote(q);
      const totals = calculateQuoteTotals(q, state.settings);
      return `
        <tr>
          <td><strong>#${q.quoteNumber || '—'}</strong></td>
          <td>${q.quoteDate || ''}</td>
          <td>${q.shipTo?.name || '<span class="muted">Unnamed</span>'}</td>
          <td>${q.origOrderNum || '—'}</td>
          <td>${rep?.name || '—'}</td>
          <td><span class="status-badge status-${q.status || 'Draft'}">${q.status || 'Draft'}</span></td>
          <td class="num"><strong>${formatCurrency(totals.totalShipped)}</strong></td>
          <td class="num">
            <button class="btn btn-outline btn-sm" data-open-q="${q.id}">Open</button>
            <button class="btn btn-ghost btn-sm" data-dup-q="${q.id}">Duplicate</button>
            <button class="btn btn-ghost btn-sm" data-print-q="${q.id}">PDF</button>
          </td>
        </tr>`;
    })
    .join('');

  tbody.querySelectorAll('[data-open-q]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = state.quotes.find((x) => x.id === btn.dataset.openQ);
      if (!q) return;
      state.quote = JSON.parse(JSON.stringify(q));
      hydrateBuilderForm();
      switchView('builder');
    });
  });
  tbody.querySelectorAll('[data-dup-q]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = state.quotes.find((x) => x.id === btn.dataset.dupQ);
      if (q) duplicateQuote(q);
    });
  });
  tbody.querySelectorAll('[data-print-q]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = state.quotes.find((x) => x.id === btn.dataset.printQ);
      if (q) printQuote(q);
    });
  });
}

// ==================== CATALOG MANAGER (ADMIN) ====================

function renderCatalogManager() {
  const cat = $('cat-mgr-category').value;
  const query = ($('cat-mgr-search').value || '').trim().toLowerCase();

  const matches = state.catalog.filter((item) => {
    if (cat !== 'ALL' && item.category !== cat) return false;
    if (query && !item.description.toLowerCase().includes(query) && !item.category.toLowerCase().includes(query)) {
      return false;
    }
    return true;
  });

  const tbody = $('cat-mgr-tbody');
  tbody.innerHTML = matches
    .map(
      (item) => `
      <tr>
        <td>${item.category}</td>
        <td><strong>${item.description}</strong></td>
        <td class="num">${formatNumber(item.sqft)}</td>
        <td class="num">${formatNumber(item.weight)}</td>
        <td class="num"><strong>${formatCurrency(item.price)}</strong></td>
        <td class="num">
          <button class="btn btn-outline btn-sm" data-edit-part="${item.id}">Edit</button>
          <button class="btn btn-ghost btn-sm danger-text" data-del-part="${item.id}">Delete</button>
        </td>
      </tr>`
    )
    .join('');

  tbody.querySelectorAll('[data-edit-part]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = state.catalog.find((p) => p.id === btn.dataset.editPart);
      if (item) openCatalogPartModal(item);
    });
  });
  tbody.querySelectorAll('[data-del-part]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('Delete this part from the catalog?')) return;
      await store.deleteCatalogItem(btn.dataset.delPart);
      state.catalog = await store.getCatalog();
      populateCategoryDropdowns();
      renderCatalogManager();
      renderPickerResults();
      showToast('Part deleted');
    });
  });
}

function openCatalogPartModal(item) {
  const isEdit = Boolean(item);
  const cats = Array.from(new Set([...CATEGORIES, ...state.catalog.map((c) => c.category)]));
  openModal(
    isEdit ? 'Edit Catalog Part' : 'Add Catalog Part',
    `<form id="part-modal-form" class="stack-sm">
      <label class="field">
        <span>Category</span>
        <select id="pm-cat">
          ${cats.map((c) => `<option value="${c}" ${item?.category === c ? 'selected' : ''}>${c}</option>`).join('')}
        </select>
      </label>
      <label class="field">
        <span>Description</span>
        <input type="text" id="pm-desc" required value="${(item?.description || '').replace(/"/g, '&quot;')}" />
      </label>
      <div class="form-grid-3">
        <label class="field">
          <span>Unit Price ($)</span>
          <input type="number" id="pm-price" required min="0" step="0.01" value="${item?.price ?? 0}" />
        </label>
        <label class="field">
          <span>SqFt</span>
          <input type="number" id="pm-sqft" min="0" step="0.01" value="${item?.sqft ?? 0}" />
        </label>
        <label class="field">
          <span>Weight (lbs)</span>
          <input type="number" id="pm-weight" min="0" step="0.05" value="${item?.weight ?? 0}" />
        </label>
      </div>
      <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:8px;">
        <button type="button" class="btn btn-outline" id="pm-cancel">Cancel</button>
        <button type="submit" class="btn btn-primary">${isEdit ? 'Save Changes' : 'Add Part'}</button>
      </div>
    </form>`
  );

  $('pm-cancel').addEventListener('click', closeModal);
  $('part-modal-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await store.saveCatalogItem({
      id: item?.id || null,
      category: $('pm-cat').value,
      description: $('pm-desc').value,
      price: Number($('pm-price').value),
      sqft: Number($('pm-sqft').value),
      weight: Number($('pm-weight').value),
      active: true,
    });
    state.catalog = await store.getCatalog();
    populateCategoryDropdowns();
    renderCatalogManager();
    renderPickerResults();
    closeModal();
    showToast(isEdit ? 'Part updated' : 'Part added to catalog');
  });
}

function openBulkPriceModal() {
  const cats = Array.from(new Set([...CATEGORIES, ...state.catalog.map((c) => c.category)]));
  openModal(
    'Bulk Percentage Price Update',
    `<form id="bulk-form" class="stack-sm">
      <p class="muted sm-text">Increase (or decrease with a negative %) prices across the entire catalog or a single category.</p>
      <div class="form-grid-2">
        <label class="field">
          <span>Category Scope</span>
          <select id="bp-cat">
            <option value="ALL">Entire Catalog (${state.catalog.length} items)</option>
            ${cats.map((c) => `<option value="${c}">${c}</option>`).join('')}
          </select>
        </label>
        <label class="field">
          <span>Percentage Change (%)</span>
          <input type="number" id="bp-pct" step="0.5" value="5" required />
        </label>
      </div>
      <div id="bp-preview" class="mode-banner" style="margin:6px 0;"></div>
      <div style="display:flex; justify-content:flex-end; gap:8px;">
        <button type="button" class="btn btn-outline" id="bp-cancel">Cancel</button>
        <button type="submit" class="btn btn-primary">Apply Price Update</button>
      </div>
    </form>`
  );

  const updatePreview = () => {
    const cat = $('bp-cat').value;
    const pct = Number($('bp-pct').value) || 0;
    const sample = state.catalog.find((c) => cat === 'ALL' || c.category === cat);
    const count = state.catalog.filter((c) => cat === 'ALL' || c.category === cat).length;
    if (sample) {
      const next = round2(sample.price * (1 + pct / 100));
      $('bp-preview').textContent = `Will update ${count} items. Example: "${sample.description}" ${formatCurrency(sample.price)} → ${formatCurrency(next)}`;
    }
  };
  updatePreview();
  $('bp-cat').addEventListener('change', updatePreview);
  $('bp-pct').addEventListener('input', updatePreview);
  $('bp-cancel').addEventListener('click', closeModal);

  $('bulk-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const cat = $('bp-cat').value;
    const pct = Number($('bp-pct').value) || 0;
    if (pct === 0) return closeModal();
    state.catalog = await store.applyBulkPriceIncrease(pct, cat);
    renderCatalogManager();
    renderPickerResults();
    closeModal();
    showToast(`Applied ${pct > 0 ? '+' : ''}${pct}% price update`);
  });
}

// ==================== REPS & SETTINGS (ADMIN) ====================

function renderRepsTable() {
  $('reps-tbody').innerHTML = state.reps
    .map(
      (r) => `
      <tr>
        <td><strong>${r.name}</strong><div class="muted sm-text">${r.title || ''}</div></td>
        <td>Ext. ${r.ext || '—'}<div class="muted sm-text">${r.direct || ''}</div></td>
        <td>${r.email}</td>
        <td><span class="badge">${r.role}</span></td>
        <td class="num"><button class="btn btn-outline btn-sm" data-edit-rep="${r.id}">Edit</button></td>
      </tr>`
    )
    .join('');

  $('reps-tbody').querySelectorAll('[data-edit-rep]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rep = state.reps.find((r) => r.id === btn.dataset.editRep);
      if (rep) openRepModal(rep);
    });
  });
}

function openRepModal(rep) {
  const isEdit = Boolean(rep);
  openModal(
    isEdit ? 'Edit Sales Rep' : 'Add Sales Rep',
    `<form id="rep-modal-form" class="stack-sm">
      <div class="form-grid-2">
        <label class="field">
          <span>Full Name</span>
          <input type="text" id="rm-name" required value="${rep?.name || ''}" />
        </label>
        <label class="field">
          <span>Title</span>
          <input type="text" id="rm-title" value="${rep?.title || 'Sales Representative'}" />
        </label>
        <label class="field">
          <span>Ext.</span>
          <input type="text" id="rm-ext" value="${rep?.ext || ''}" />
        </label>
        <label class="field">
          <span>Direct Phone</span>
          <input type="text" id="rm-direct" value="${rep?.direct || ''}" />
        </label>
        <label class="field">
          <span>Email</span>
          <input type="email" id="rm-email" required value="${rep?.email || ''}" />
        </label>
        <label class="field">
          <span>Role</span>
          <select id="rm-role">
            <option value="rep" ${rep?.role !== 'admin' ? 'selected' : ''}>Sales Rep</option>
            <option value="admin" ${rep?.role === 'admin' ? 'selected' : ''}>Admin</option>
          </select>
        </label>
      </div>
      ${
        store.mode === 'local'
          ? `<label class="field">
              <span>Local Login Password ${isEdit ? '(leave blank to keep current)' : ''}</span>
              <input type="text" id="rm-pass" placeholder="${isEdit ? 'Unchanged' : 'sales'}" />
            </label>`
          : `<p class="muted sm-text">In Supabase Mode, invite new users via Supabase Auth Dashboard and match their profile here.</p>`
      }
      <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:8px;">
        <button type="button" class="btn btn-outline" id="rm-cancel">Cancel</button>
        <button type="submit" class="btn btn-primary">${isEdit ? 'Save Rep' : 'Add Rep'}</button>
      </div>
    </form>`
  );

  $('rm-cancel').addEventListener('click', closeModal);
  $('rep-modal-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await store.saveRep({
      id: rep?.id || null,
      name: $('rm-name').value,
      title: $('rm-title').value,
      ext: $('rm-ext').value,
      direct: $('rm-direct').value,
      email: $('rm-email').value,
      role: $('rm-role').value,
      password: $('rm-pass')?.value || '',
    });
    state.reps = await store.getReps();
    populateRepDropdowns();
    renderRepsTable();
    closeModal();
    showToast(isEdit ? 'Rep updated' : 'Rep added');
  });
}

function hydrateSettingsForm() {
  const s = state.settings;
  $('set-sc-tax').value = s.scTaxRate ?? 7.0;
  $('set-box-rate').value = s.boxingRate ?? 75;
  $('set-cc-fee').value = s.ccFeePercent ?? 4.0;
  $('set-cg-good').value = s.customGlassRates?.good ?? 37.0;
  $('set-cg-better').value = s.customGlassRates?.betterUpcharge ?? 13.75;
  $('set-cg-best').value = s.customGlassRates?.bestUpcharge ?? 24.0;

  const sb = store.getSupabaseConfig();
  $('sb-url').value = sb?.url || '';
  $('sb-key').value = sb?.anonKey || '';
}

async function saveSettingsForm(e) {
  e.preventDefault();
  const next = {
    ...state.settings,
    scTaxRate: Number($('set-sc-tax').value) || 0,
    boxingRate: Number($('set-box-rate').value) || 0,
    ccFeePercent: Number($('set-cc-fee').value) || 0,
    customGlassRates: {
      ...state.settings.customGlassRates,
      good: Number($('set-cg-good').value) || 37,
      betterUpcharge: Number($('set-cg-better').value) || 13.75,
      bestUpcharge: Number($('set-cg-best').value) || 24,
    },
  };
  state.settings = await store.saveSettings(next);
  updateCustomGlassPreview();
  updateTotalsUI();
  showToast('Global pricing defaults saved');
}

function saveSupabaseForm(e) {
  e.preventDefault();
  store.saveSupabaseConfig($('sb-url').value, $('sb-key').value);
  showToast('Supabase settings saved — reloading...');
  setTimeout(() => window.location.reload(), 600);
}

boot();
