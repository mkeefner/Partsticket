// Official Florian Solar Products, L.L.C. Printable / PDF Parts Order Form

import { calculateQuoteTotals, formatCurrency, formatNumber, round2 } from './pricing.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderPrintableOrderHTML(quote, rep, settings) {
  const totals = calculateQuoteTotals(quote, settings);
  const ship = quote.shipTo || {};
  const cityStateZip = [ship.city, ship.state, ship.zip].filter(Boolean).join(', ');
  const items = quote.items || [];

  const rowsHtml =
    items.length > 0
      ? items
          .map((item) => {
            const lineTotal = round2((Number(item.qty) || 0) * (Number(item.unitPrice) || 0));
            return `
              <tr>
                <td class="po-center">${formatNumber(item.qty, 2)}</td>
                <td>${esc(item.description)}</td>
                <td class="po-right">${formatCurrency(item.unitPrice)}</td>
                <td class="po-right po-bold">${formatCurrency(lineTotal)}</td>
              </tr>
            `;
          })
          .join('')
      : `<tr><td colspan="4" class="po-center po-muted">No line items added yet</td></tr>`;

  const taxLabel =
    totals.salesTaxRate > 0
      ? `Sales Tax (${formatNumber(totals.salesTaxRate, 2)}%):`
      : 'Sales Tax:';
  const taxDisplay = totals.salesTaxRate > 0 ? formatCurrency(totals.salesTaxAmount) : 'N/A';

  const laborHtml =
    totals.estimatedLabor > 0
      ? `<div class="po-labor-bar">
          <span>Estimated Labor Cost by sub-contractor on prepared site, non-union, non-prevailing wage:</span>
          <strong>${formatCurrency(totals.estimatedLabor)}</strong>
          <span>Paid direct to installer.</span>
        </div>`
      : '';

  return `
    <div class="po-sheet">
      <!-- Header -->
      <div class="po-header">
        <div class="po-company">
          <div class="po-company-title">${esc(settings.name)}</div>
          <div>${esc(settings.displayName)}</div>
          <div>${esc(settings.addressLine1)}</div>
          <div>${esc(settings.addressLine2)}</div>
        </div>
        <div class="po-doc-meta">
          <div class="po-doc-title">PARTS ORDER</div>
          <table class="po-meta-table">
            <tr><td>Phone:</td><td>${esc(settings.phone)}</td></tr>
            <tr><td>Direct:</td><td>${esc(rep?.direct || '')}</td></tr>
            <tr><td>Fax:</td><td>${esc(settings.fax)}</td></tr>
            <tr><td>AD Code:</td><td>${esc(quote.adCode || '0')}</td></tr>
          </table>
        </div>
      </div>

      <!-- Sales Rep Strip -->
      <div class="po-rep-strip">
        <div>
          <span class="po-label">Date</span>
          <span class="po-val">${esc(quote.quoteDate || '')}</span>
        </div>
        <div>
          <span class="po-label">Sale Authorized By</span>
          <span class="po-val">${esc(rep?.name || '')}</span>
        </div>
        <div>
          <span class="po-label">Title</span>
          <span class="po-val">${esc(rep?.title || '')}</span>
        </div>
        <div>
          <span class="po-label">Ext.</span>
          <span class="po-val">${rep?.ext ? `Ext. ${esc(rep.ext)}` : '—'}</span>
        </div>
        <div>
          <span class="po-label">Email</span>
          <span class="po-val">${esc(rep?.email || '')}</span>
        </div>
      </div>

      <!-- Quote & Ship To -->
      <div class="po-info-grid">
        <div class="po-box">
          <div class="po-box-title">Order Reference</div>
          <div class="po-kv"><span>Quote #:</span><strong>${esc(quote.quoteNumber || 'DRAFT')}</strong></div>
          <div class="po-kv"><span>Orig Order #:</span><span>${esc(quote.origOrderNum || '—')}</span></div>
          <div class="po-kv"><span>Status:</span><span>${esc(quote.status || 'Draft')}</span></div>
        </div>
        <div class="po-box po-box-wide">
          <div class="po-box-title">Ship To</div>
          <div class="po-shipto-grid">
            <div class="po-kv"><span>Name:</span><strong>${esc(ship.name || '')}</strong></div>
            <div class="po-kv"><span>Phone:</span><span>${esc(ship.phone || '')}</span></div>
            <div class="po-kv"><span>Address:</span><span>${esc(ship.address1 || '')}</span></div>
            <div class="po-kv"><span>Email:</span><span>${esc(ship.email || '')}</span></div>
            ${ship.address2 ? `<div class="po-kv"><span>Address 2:</span><span>${esc(ship.address2)}</span></div>` : '<div></div>'}
            <div class="po-kv"><span>City / State / Zip:</span><span>${esc(cityStateZip)}</span></div>
          </div>
        </div>
      </div>

      <!-- Line Items Table -->
      <table class="po-items-table">
        <thead>
          <tr>
            <th style="width: 70px;" class="po-center">Qt.</th>
            <th>Description</th>
            <th style="width: 115px;" class="po-right">Each</th>
            <th style="width: 125px;" class="po-right">Total</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      <!-- Metrics + Totals -->
      <div class="po-summary-row">
        <div class="po-metrics">
          <div class="po-metric-card">
            <span class="po-label">Total SqFt</span>
            <span class="po-metric-val">${formatNumber(totals.totalSqFt, 2)} sq ft</span>
          </div>
          <div class="po-metric-card">
            <span class="po-label">Total Weight</span>
            <span class="po-metric-val">${formatNumber(totals.totalWeight, 2)} lbs</span>
          </div>
          ${
            quote.notes
              ? `<div class="po-notes-box"><span class="po-label">Order Notes</span><div>${esc(quote.notes)}</div></div>`
              : ''
          }
          <div class="po-freight-note">*Freight and fees subject to change.</div>
        </div>

        <table class="po-totals-table">
          <tr>
            <td>Material Cost:</td>
            <td class="po-right">${formatCurrency(totals.materialCost)}</td>
          </tr>
          ${
            totals.discountAmount > 0
              ? `<tr>
                  <td>Discount (${formatNumber(totals.discountPercent, 2)}%):</td>
                  <td class="po-right">-${formatCurrency(totals.discountAmount)}</td>
                </tr>`
              : ''
          }
          ${
            totals.surchargeAmount > 0
              ? `<tr>
                  <td>Surcharge${totals.surchargeType === 'percent' ? ` (${formatNumber(totals.surchargeValue, 2)}%)` : ''}:</td>
                  <td class="po-right">${formatCurrency(totals.surchargeAmount)}</td>
                </tr>`
              : ''
          }
          <tr>
            <td>${taxLabel}</td>
            <td class="po-right">${taxDisplay}</td>
          </tr>
          <tr>
            <td>Boxing (${formatNumber(totals.boxCount, 0)} × ${formatCurrency(totals.boxRate)}):</td>
            <td class="po-right">${formatCurrency(totals.boxingTotal)}</td>
          </tr>
          <tr>
            <td>*Freight:</td>
            <td class="po-right">${formatCurrency(totals.freightTotal)}</td>
          </tr>
          <tr class="po-total-primary">
            <td>Total Material Cost Shipped:</td>
            <td class="po-right">${formatCurrency(totals.totalShipped)}</td>
          </tr>
          <tr class="po-total-cc">
            <td>Total Material Cost Shipped if CC Used (+${formatNumber(totals.ccFeePercent, 0)}%):</td>
            <td class="po-right">${formatCurrency(totals.totalWithCC)}</td>
          </tr>
        </table>
      </div>

      ${laborHtml}

      <!-- Terms & Conditions -->
      <div class="po-terms">
        <div class="po-terms-title">Terms &amp; Conditions</div>
        <p>${esc(settings.termsText).replace(/\n\n/g, '</p><p>')}</p>
      </div>

      <!-- Signature & Payment Authorization -->
      <div class="po-sign-section">
        <div class="po-sign-grid">
          <div class="po-sign-field">
            <div class="po-line"></div>
            <div class="po-sign-caption">Customer (Print Name)</div>
          </div>
          <div class="po-sign-field">
            <div class="po-line"></div>
            <div class="po-sign-caption">Approved By (Signature)</div>
          </div>
          <div class="po-sign-field po-sign-date">
            <div class="po-line"></div>
            <div class="po-sign-caption">Date</div>
          </div>
        </div>

        <div class="po-billing-line">
          <span class="po-sign-caption">Billing Address:</span>
          <div class="po-line"></div>
        </div>

        <!-- Payment Method Checkboxes -->
        <div class="po-payment-box">
          <div class="po-payment-header">
            <span class="po-payment-title">Payment Method (Check One):</span>
            <div class="po-checkbox-row">
              <span class="po-check-item"><span class="po-checkbox"></span> Check</span>
              <span class="po-check-item"><span class="po-checkbox"></span> ACH / Wire</span>
              <span class="po-check-item"><span class="po-checkbox"></span> Credit Card</span>
            </div>
          </div>

          <div class="po-cc-warning">
            <span>NO AMERICAN EXPRESS CARDS ACCEPTED</span>
            <span>4% Processing Fee Will Be Added to ALL Credit Card Payments</span>
          </div>

          <div class="po-cc-fields">
            <div class="po-cc-field po-cc-wide">
              <div class="po-cc-label">Cardholder Name (as shown on card)</div>
              <div class="po-cc-input-box"></div>
            </div>
            <div class="po-cc-field po-cc-wide">
              <div class="po-cc-label">Credit Card Number (Visa / MasterCard / Discover — NO AMEX)</div>
              <div class="po-cc-input-box"></div>
            </div>
            <div class="po-cc-field">
              <div class="po-cc-label">EXP Date (MM/YY)</div>
              <div class="po-cc-input-box"></div>
            </div>
            <div class="po-cc-field">
              <div class="po-cc-label">CVV #</div>
              <div class="po-cc-input-box"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
