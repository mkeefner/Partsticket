// Pure pricing calculation engine for Florian Solar Products Parts Orders

export function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

export function formatCurrency(n) {
  const val = Number(n) || 0;
  return val.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatNumber(n, decimals = 2) {
  const val = Number(n) || 0;
  return val.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

/**
 * Custom Glass Calculator
 * Good (CL/CL): $37.00/sqft
 * Better (G70/CL): $37.00 + $13.75 = $50.75/sqft
 * Best (55/27): $37.00 + $24.00 = $61.00/sqft
 * Trap: +$100, Shape: +$275
 */
export function calculateCustomGlass({ lengthIn, widthIn, tier, shape, rates }) {
  const L = Math.max(0, Number(lengthIn) || 0);
  const W = Math.max(0, Number(widthIn) || 0);
  const sqft = round2((L * W) / 144);

  const baseRate = Number(rates?.good ?? 37.0);
  const betterUp = Number(rates?.betterUpcharge ?? 13.75);
  const bestUp = Number(rates?.bestUpcharge ?? 24.0);
  const trapAdd = Number(rates?.trapAddon ?? 100.0);
  const shapeAdd = Number(rates?.shapeAddon ?? 275.0);

  let ratePerSqFt = baseRate;
  let tierLabel = 'Good (CL/CL)';
  if (tier === 'better') {
    ratePerSqFt = round2(baseRate + betterUp);
    tierLabel = 'Better (G70/CL)';
  } else if (tier === 'best') {
    ratePerSqFt = round2(baseRate + bestUp);
    tierLabel = 'Best (55/27)';
  }

  let shapeAddon = 0;
  let shapeLabel = 'Rectangle';
  if (shape === 'trap') {
    shapeAddon = trapAdd;
    shapeLabel = 'Trapezoid';
  } else if (shape === 'shape') {
    shapeAddon = shapeAdd;
    shapeLabel = 'Custom Shape';
  }

  const unitPrice = sqft > 0 ? round2(sqft * ratePerSqFt + shapeAddon) : 0;
  // Matches spreadsheet convention where glass weight roughly tracks rounded-up SqFt
  const estimatedWeight = sqft > 0 ? Math.ceil(sqft) : 0;

  const shapeSuffix = shape === 'rect' ? '' : ` — ${shapeLabel}`;
  const description = `Custom Glass ${tierLabel}${shapeSuffix} (${L}" × ${W}", ${sqft} sq ft)`;

  return {
    sqft,
    ratePerSqFt,
    shapeAddon,
    unitPrice,
    estimatedWeight,
    description,
  };
}

/**
 * Resolve effective Sales Tax % for a quote:
 * - If manual override is set, use it
 * - Else if Ship To State is SC, auto-apply settings.scTaxRate
 * - Else 0% (N/A)
 */
export function resolveSalesTaxRate(quote, settings) {
  if (quote.taxOverride !== null && quote.taxOverride !== undefined && quote.taxOverride !== '') {
    return {
      rate: Math.max(0, Number(quote.taxOverride) || 0),
      source: 'override',
    };
  }
  const state = (quote.shipTo?.state || '').trim().toUpperCase();
  if (state === 'SC' || state === 'SOUTH CAROLINA') {
    return {
      rate: Math.max(0, Number(settings?.scTaxRate ?? 7.0)),
      source: 'sc-auto',
    };
  }
  return { rate: 0, source: 'na' };
}

/**
 * Compute full quote totals:
 * - Whole-quote discount applies to Material Cost only (before Boxing, Freight & Tax)
 * - 4% Credit Card fee applies to the full grand total (incl. Boxing, Freight & Tax)
 */
export function calculateQuoteTotals(quote, settings) {
  const items = Array.isArray(quote.items) ? quote.items : [];

  let materialCost = 0;
  let totalSqFt = 0;
  let totalWeight = 0;

  for (const item of items) {
    const qty = Math.max(0, Number(item.qty) || 0);
    const unitPrice = Math.max(0, Number(item.unitPrice) || 0);
    const sqft = Math.max(0, Number(item.sqft) || 0);
    const weight = Math.max(0, Number(item.weight) || 0);

    materialCost += round2(qty * unitPrice);
    totalSqFt += qty * sqft;
    totalWeight += qty * weight;
  }

  materialCost = round2(materialCost);
  totalSqFt = round2(totalSqFt);
  totalWeight = round2(totalWeight);

  const discountPercent = Math.min(100, Math.max(0, Number(quote.discountPercent) || 0));
  const discountAmount = round2(materialCost * (discountPercent / 100));

  const surchargeValue = Math.max(0, Number(quote.surchargeValue) || 0);
  const surchargeType = quote.surchargeType === 'percent' ? 'percent' : 'flat';
  const surchargeAmount =
    surchargeType === 'percent'
      ? round2(materialCost * (surchargeValue / 100))
      : round2(surchargeValue);

  const netMaterialCost = Math.max(0, round2(materialCost - discountAmount + surchargeAmount));

  const { rate: salesTaxRate, source: taxSource } = resolveSalesTaxRate(quote, settings);
  const salesTaxAmount = round2(netMaterialCost * (salesTaxRate / 100));

  const boxCount = Math.max(0, Number(quote.boxCount ?? 1));
  const boxRate = Math.max(0, Number(quote.boxRate ?? settings?.boxingRate ?? 75));
  const boxingTotal = round2(boxCount * boxRate);

  const freightTotal = Math.max(0, round2(Number(quote.freight) || 0));

  const totalShipped = round2(netMaterialCost + salesTaxAmount + boxingTotal + freightTotal);

  const ccFeePercent = Math.max(0, Number(settings?.ccFeePercent ?? 4.0));
  const ccFeeAmount = round2(totalShipped * (ccFeePercent / 100));
  const totalWithCC = round2(totalShipped + ccFeeAmount);

  const estimatedLabor = Math.max(0, round2(Number(quote.estimatedLabor) || 0));

  return {
    materialCost,
    totalSqFt,
    totalWeight,
    discountPercent,
    discountAmount,
    surchargeType,
    surchargeValue,
    surchargeAmount,
    netMaterialCost,
    salesTaxRate,
    taxSource,
    salesTaxAmount,
    boxCount,
    boxRate,
    boxingTotal,
    freightTotal,
    totalShipped,
    ccFeePercent,
    ccFeeAmount,
    totalWithCC,
    estimatedLabor,
  };
}
