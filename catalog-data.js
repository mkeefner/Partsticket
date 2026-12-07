// Complete Florian Solar Products, L.L.C. catalog seeded from the current price list

export const COMPANY_DEFAULTS = {
  name: 'FLORIAN SOLAR PRODUCTS, L.L.C.',
  displayName: 'Florian Solar Products, L.L.C.',
  addressLine1: '549 Aviation Blvd.',
  addressLine2: 'Georgetown, SC 29440',
  phone: '800-356-7426',
  fax: '843-520-4605',
  scTaxRate: 7.0, // Default SC sales tax % (editable in Admin Settings)
  boxingRate: 75.0,
  ccFeePercent: 4.0,
  customGlassRates: {
    good: 37.0,          // CL/CL base per sqft
    betterUpcharge: 13.75, // G70/CL (+13.75 => $50.75/sqft)
    bestUpcharge: 24.0,    // 55/27 (+24.00 => $61.00/sqft)
    trapAddon: 100.0,
    shapeAddon: 275.0,
  },
  termsText: `Please review the terms and specifications within this "Parts Order" and call the above listed salesperson with any modifications or changes. If the above-described system meets to your satisfaction, please sign this Sales Order below and return it to us as soon as possible together with your payment of the above Payment Amount. Payment may be made by wire transfer, cashier's check, money order, certified check, personal check or most major credit cards (please include your account information below). A 4% Credit Card Fee Will Be Added to All Credit Card Payments. This payment constitutes full and final settlement of the allocation of primary raw materials and any remittance is not cancelable. By executing this Sales Agreement and including your credit card information below, you hereby authorize that your credit card be charged the Deposit Amount. Upon our receipt and acceptance of your order and deposit, we will send you an order acknowledgment and confirmation. The balance of the Purchase Price due shall be due COD but arrangements may be made to pay prior to shipping pursuant to terms provided by Florian in order to avoid additional COD charges. This document constitutes an offer from CUSTOMER to FLORIAN SOLAR PRODUCTS, L.L.C. ("Florian") upon the terms stated herein which shall be irrevocable for a term of ten (10) days. CUSTOMER and Florian shall be fully bound by all terms of the Sales Order upon acceptance of CUSTOMER's offer by Florian within the ten (10) day offer period pursuant to the terms herein.

CUSTOMER ACKNOWLEDGES BY ITS SIGNATURE THAT IT HAS READ THIS SALES ORDER, UNDERSTANDS IT AND IT CONSTITUTES THE ENTIRE SALES ORDER, UNDERSTANDINGS AND REPRESENTATIONS EXPRESS OR IMPLIED BETWEEN CUSTOMER AND FLORIAN SOLAR PRODUCTS, L.L.C. WITH RESPECT TO THE GOODS AND SERVICES FURNISHED OR TO BE FURNISHED HEREUNDER AND THAT EXCEPT AS OTHERWISE PROVIDED HEREIN THIS SUPERSEDES ALL PRIOR COMMUNICATIONS BETWEEN THE PARTIES INCLUDING ALL ORAL AND WRITTEN PROPOSALS. BY EXECUTING THIS SALES ORDER, THE UNDERSIGNED ACKNOWLEDGES THAT HE OR SHE HAS READ AND UNDERSTANDS THIS SALES ORDER AND CERTIFIES THAT HE OR SHE IS AUTHORIZED TO EXECUTE THIS SALES ORDER ON BEHALF OF CUSTOMER.`,
};

export const BOX_DIMENSIONS = [
  { name: 'A-Lite Box', dims: '49" × 35" × 5"' },
  { name: 'B-Lite Box', dims: '48" × 35" × 12"' },
  { name: 'Parts Box', dims: '36" × 13" × 9"' },
  { name: 'Glass Box', dims: '49" × 33" × 5"' },
];

export const DISCOUNT_PRESETS = [
  { group: 'Customer', label: 'No Discount (0%)', percent: 0 },
  { group: 'Customer', label: 'Customer 5%', percent: 5 },
  { group: 'Customer', label: 'Customer 10%', percent: 10 },
  { group: 'Customer', label: 'Customer 15%', percent: 15 },
  { group: 'Customer', label: 'Customer 20%', percent: 20 },
  { group: 'Dealer', label: 'Dealer 25%', percent: 25 },
  { group: 'Dealer', label: 'Dealer 35%', percent: 35 },
  { group: 'Warranty', label: 'Warranty 30%', percent: 30 },
  { group: 'Warranty', label: 'Warranty 40%', percent: 40 },
  { group: 'Warranty', label: 'Warranty 50%', percent: 50 },
  { group: 'Warranty', label: 'Warranty 100%', percent: 100 },
];

export const CATEGORIES = [
  'Glass Replacement',
  'Single Pane Glass',
  'Panel Board',
  'Clips / Screws / Caps',
  'Door Kits & Windows',
  'Gaskets & Tape',
  'Ridge Vents',
  'Side Vents',
  'Greenhouse Add-ons',
  'Janco Slat Shades',
];

export const INITIAL_CATALOG = [
  // --- Glass Replacement ---
  { id: 'gl-a-cl', category: 'Glass Replacement', description: 'A-Lite CL/CL Glass (30"x46")', price: 295.00, sqft: 9.58, weight: 10, active: true },
  { id: 'gl-a-bet', category: 'Glass Replacement', description: 'A-Lite Better/CL Glass (30"x46")', price: 415.00, sqft: 9.58, weight: 10, active: true },
  { id: 'gl-a-best', category: 'Glass Replacement', description: 'A-Lite Best/CL Glass (30"x46")', price: 505.00, sqft: 9.58, weight: 10, active: true },
  { id: 'gl-b-cl', category: 'Glass Replacement', description: 'B-Lite CL/CL Glass (30"x39-1/8")', price: 695.00, sqft: 9.0, weight: 9, active: true },
  { id: 'gl-b-bet', category: 'Glass Replacement', description: 'B-Lite Better/CL Glass (30"x39-1/8")', price: 875.00, sqft: 9.0, weight: 9, active: true },
  { id: 'gl-p-cl', category: 'Glass Replacement', description: 'P-Lite CL/CL Glass (32"x34")', price: 575.00, sqft: 7.56, weight: 8, active: true },
  { id: 'gl-p-bet', category: 'Glass Replacement', description: 'P-Lite Better/CL Glass (32"x34")', price: 675.00, sqft: 7.56, weight: 8, active: true },
  { id: 'gl-c-cl', category: 'Glass Replacement', description: 'C-Lite CL/CL Glass (30"x31-1/4")', price: 210.00, sqft: 6.67, weight: 7, active: true },
  { id: 'gl-c-bet', category: 'Glass Replacement', description: 'C-Lite Better/CL Glass (30"x31-1/4")', price: 295.00, sqft: 6.67, weight: 7, active: true },
  { id: 'gl-c-best', category: 'Glass Replacement', description: 'C-Lite Best/CL Glass (30"x31-1/4")', price: 355.00, sqft: 6.67, weight: 7, active: true },
  { id: 'gl-se-cl', category: 'Glass Replacement', description: 'SE-Lite CL/CL Glass (30"x36-1/4")', price: 245.00, sqft: 7.91, weight: 8, active: true },
  { id: 'gl-se-bet', category: 'Glass Replacement', description: 'SE-Lite Better/CL Glass (30"x36-1/4")', price: 345.00, sqft: 7.91, weight: 8, active: true },
  { id: 'gl-se-best', category: 'Glass Replacement', description: 'SE-Lite Best/CL Glass (30"x36-1/4")', price: 420.00, sqft: 7.91, weight: 8, active: true },

  // --- Single Pane Glass ---
  { id: 'sp-a', category: 'Single Pane Glass', description: 'A-Lite Single Pane Clear (30"x46")', price: 147.50, sqft: 9.58, weight: 10, active: true },
  { id: 'sp-c', category: 'Single Pane Glass', description: 'C-Lite Single Pane Clear (30"x31-1/4")', price: 105.00, sqft: 6.67, weight: 7, active: true },
  { id: 'sp-se', category: 'Single Pane Glass', description: 'SE-Lite Single Pane Clear (30"x36-1/4")', price: 122.50, sqft: 7.91, weight: 8, active: true },
  { id: 'sp-b', category: 'Single Pane Glass', description: 'B-Lite Single Pane Clear (30"x39-1/8")', price: 347.50, sqft: 9.0, weight: 9, active: true },

  // --- Panel Board ---
  { id: 'pb-alite', category: 'Panel Board', description: 'Panel Board A-Lite', price: 350.00, sqft: 0, weight: 1, active: true },

  // --- Clips / Screws / Caps ---
  { id: 'csc-geneva', category: 'Clips / Screws / Caps', description: 'Geneva Cross Clips', price: 1.75, sqft: 0, weight: 0.05, active: true },
  { id: 'csc-emem', category: 'Clips / Screws / Caps', description: 'E Member Screws', price: 0.60, sqft: 0, weight: 0.05, active: true },
  { id: 'csc-mbcap-ft', category: 'Clips / Screws / Caps', description: 'Main Bar Cap (Per Foot)', price: 14.00, sqft: 0, weight: 0.05, active: true },
  { id: 'csc-flatcap-30', category: 'Clips / Screws / Caps', description: '30" Flat Cap', price: 30.00, sqft: 0, weight: 0.5, active: true },
  { id: 'csc-mbcap-30', category: 'Clips / Screws / Caps', description: '30" Main Bar Cap', price: 30.00, sqft: 0, weight: 0.5, active: true },
  { id: 'csc-lgclip', category: 'Clips / Screws / Caps', description: 'Large Glazing Clips (F22)', price: 1.50, sqft: 0, weight: 0.05, active: true },
  { id: 'csc-smclip', category: 'Clips / Screws / Caps', description: 'Small Glazing Clips (F11)', price: 1.50, sqft: 0, weight: 0.05, active: true },
  { id: 'csc-spdclip', category: 'Clips / Screws / Caps', description: 'Speed Clips', price: 1.50, sqft: 0, weight: 0.05, active: true },
  { id: 'csc-spdscrw', category: 'Clips / Screws / Caps', description: 'Speed Screws', price: 0.40, sqft: 0, weight: 0.05, active: true },
  { id: 'csc-setblk', category: 'Clips / Screws / Caps', description: 'Setting Blocks', price: 0.50, sqft: 0, weight: 0.05, active: true },
  { id: 'csc-nylon', category: 'Clips / Screws / Caps', description: 'Nylon Spacer', price: 0.16, sqft: 0, weight: 0.01, active: true },
  { id: 'csc-panhead', category: 'Clips / Screws / Caps', description: '1/4x20 7/8 Panhead', price: 0.26, sqft: 0, weight: 0.02, active: true },
  { id: 'csc-motor', category: 'Clips / Screws / Caps', description: 'RV/SV Motor Kit', price: 1740.00, sqft: 0, weight: 12, active: true },
  { id: 'csc-arm', category: 'Clips / Screws / Caps', description: 'Motor Operation Arm', price: 48.00, sqft: 0, weight: 1, active: true },
  { id: 'csc-hanger', category: 'Clips / Screws / Caps', description: 'Shaft Hanger', price: 35.00, sqft: 0, weight: 0.5, active: true },
  { id: 'csc-sill', category: 'Clips / Screws / Caps', description: 'Interior/Exterior Sill Trim per Bay', price: 22.00, sqft: 0, weight: 1, active: true },

  // --- Door Kits & Windows ---
  { id: 'dk-5sl-cl', category: 'Door Kits & Windows', description: '5\' Al. Sliding Door CL/CL Kit w/ Screen, Lock and Key', price: 3069.50, sqft: 0, weight: 15, active: true },
  { id: 'dk-5sl-g70', category: 'Door Kits & Windows', description: '5\' Al. Sliding Door Kit G70/CL w/ Screen, Lock and Key', price: 3267.50, sqft: 0, weight: 15, active: true },
  { id: 'dk-3x7-cl', category: 'Door Kits & Windows', description: '3\'x7\' Swing Door Kit CL/CL w/ Lock and Key', price: 4230.00, sqft: 0, weight: 16, active: true },
  { id: 'dk-3x7-g70', category: 'Door Kits & Windows', description: '3\'x7\' Swing Door Kit G70/CL w/ Lock and Key', price: 4450.00, sqft: 0, weight: 16, active: true },
  { id: 'dk-6x7-cl', category: 'Door Kits & Windows', description: '6\'x7\' Double Door Kit CL/CL w/ Lock and Key', price: 6535.00, sqft: 0, weight: 32, active: true },
  { id: 'dk-6x7-g70', category: 'Door Kits & Windows', description: '6\'x7\' Double Door Kit G70/CL w/ Lock and Key', price: 6975.00, sqft: 0, weight: 32, active: true },
  { id: 'dk-hobby', category: 'Door Kits & Windows', description: '36" Screen Hobby Door', price: 1525.00, sqft: 0, weight: 12, active: true },
  { id: 'dk-5sl-frame', category: 'Door Kits & Windows', description: '5\' Aluminum Sliding Door w/ Screen, Lock and Key (Door Only)', price: 2525.00, sqft: 0, weight: 15, active: true },
  { id: 'dk-3x7-frame', category: 'Door Kits & Windows', description: '3\'x7\' Swing Door w/ Lock and Key (Door Only)', price: 3625.00, sqft: 0, weight: 16, active: true },
  { id: 'dk-6x7-frame', category: 'Door Kits & Windows', description: '6\'x7\' Double Door w/ Lock and Key (Door Only)', price: 5325.00, sqft: 0, weight: 32, active: true },
  { id: 'dk-10dbl', category: 'Door Kits & Windows', description: '10\' (4-Bay) Aluminum Double Sliding Door w/ Screen and Lock', price: 7125.00, sqft: 0, weight: 40, active: true },
  { id: 'dk-awning', category: 'Door Kits & Windows', description: 'GP Awning Window w/ Screen', price: 1495.00, sqft: 0, weight: 10, active: true },

  // --- Gaskets & Tape ---
  { id: 'gt-401', category: 'Gaskets & Tape', description: 'Interior Glazing Gasket (401)', price: 1.95, sqft: 0, weight: 0.2, active: true },
  { id: 'gt-402', category: 'Gaskets & Tape', description: 'Exterior Glazing Gasket (402)', price: 1.95, sqft: 0, weight: 0.2, active: true },
  { id: 'gt-502', category: 'Gaskets & Tape', description: '502 Gable Cap Gasket', price: 5.50, sqft: 0, weight: 0.2, active: true },
  { id: 'gt-406', category: 'Gaskets & Tape', description: '406 Filler Gasket', price: 4.50, sqft: 0, weight: 0.2, active: true },
  { id: 'gt-foam', category: 'Gaskets & Tape', description: 'Foam Tape (Per Roll) 200\'', price: 80.00, sqft: 0, weight: 0.2, active: true },
  { id: 'gt-butyl', category: 'Gaskets & Tape', description: 'Butyl Tape (Per Roll) 25\'', price: 25.00, sqft: 0, weight: 0.2, active: true },
  { id: 'gt-glaz', category: 'Gaskets & Tape', description: 'Glazing Gasket', price: 1.50, sqft: 0, weight: 0.2, active: true },

  // --- Ridge Vents ---
  { id: 'rv-3', category: 'Ridge Vents', description: '3 Bay Motorized Ridge Vent w/ Thermostat & Screens', price: 5016.00, sqft: 0, weight: 20, active: true },
  { id: 'rv-4', category: 'Ridge Vents', description: '4 Bay Motorized Ridge Vent w/ Thermostat & Screens', price: 5351.50, sqft: 0, weight: 27.5, active: true },
  { id: 'rv-5', category: 'Ridge Vents', description: '5 Bay Motorized Ridge Vent w/ Thermostat & Screens', price: 5692.50, sqft: 0, weight: 35, active: true },
  { id: 'rv-6', category: 'Ridge Vents', description: '6 Bay Motorized Ridge Vent w/ Thermostat & Screens', price: 6017.00, sqft: 0, weight: 40, active: true },
  { id: 'rv-7', category: 'Ridge Vents', description: '7 Bay Motorized Ridge Vent w/ Thermostat & Screens', price: 6369.00, sqft: 0, weight: 47.5, active: true },
  { id: 'rv-8', category: 'Ridge Vents', description: '8 Bay Motorized Ridge Vent w/ Thermostat & Screens', price: 6759.50, sqft: 0, weight: 52.5, active: true },
  { id: 'rv-9', category: 'Ridge Vents', description: '9 Bay Motorized Ridge Vent w/ Thermostat & Screens', price: 7084.00, sqft: 0, weight: 60, active: true },
  { id: 'rv-10', category: 'Ridge Vents', description: '10 Bay Motorized Ridge Vent w/ Thermostat & Screens', price: 7425.00, sqft: 0, weight: 65, active: true },
  { id: 'rv-11', category: 'Ridge Vents', description: '11 Bay Motorized Ridge Vent w/ Thermostat & Screens', price: 7755.00, sqft: 0, weight: 72.5, active: true },
  { id: 'rv-12', category: 'Ridge Vents', description: '12 Bay Motorized Ridge Vent w/ Thermostat & Screens', price: 9285.00, sqft: 0, weight: 80, active: true },
  { id: 'rv-13', category: 'Ridge Vents', description: '13 Bay Motorized Ridge Vent w/ Thermostat & Screens', price: 9615.00, sqft: 0, weight: 85, active: true },
  { id: 'rv-14', category: 'Ridge Vents', description: '14 Bay Motorized Ridge Vent w/ Thermostat & Screens', price: 9961.50, sqft: 0, weight: 92.5, active: true },

  // --- Side Vents ---
  { id: 'sv-3', category: 'Side Vents', description: '3 Bay Motorized Side Vent w/ Thermostat & Screens', price: 5016.00, sqft: 0, weight: 20, active: true },
  { id: 'sv-4', category: 'Side Vents', description: '4 Bay Motorized Side Vent w/ Thermostat & Screens', price: 5351.50, sqft: 0, weight: 27.5, active: true },
  { id: 'sv-5', category: 'Side Vents', description: '5 Bay Motorized Side Vent w/ Thermostat & Screens', price: 5692.50, sqft: 0, weight: 35, active: true },
  { id: 'sv-6', category: 'Side Vents', description: '6 Bay Motorized Side Vent w/ Thermostat & Screens', price: 6017.00, sqft: 0, weight: 40, active: true },
  { id: 'sv-7', category: 'Side Vents', description: '7 Bay Motorized Side Vent w/ Thermostat & Screens', price: 6369.00, sqft: 0, weight: 47.5, active: true },
  { id: 'sv-8', category: 'Side Vents', description: '8 Bay Motorized Side Vent w/ Thermostat & Screens', price: 6759.50, sqft: 0, weight: 52.5, active: true },
  { id: 'sv-9', category: 'Side Vents', description: '9 Bay Motorized Side Vent w/ Thermostat & Screens', price: 7084.00, sqft: 0, weight: 60, active: true },
  { id: 'sv-10', category: 'Side Vents', description: '10 Bay Motorized Side Vent w/ Thermostat & Screens', price: 7425.00, sqft: 0, weight: 65, active: true },
  { id: 'sv-11', category: 'Side Vents', description: '11 Bay Motorized Side Vent w/ Thermostat & Screens', price: 7755.00, sqft: 0, weight: 72.5, active: true },
  { id: 'sv-12', category: 'Side Vents', description: '12 Bay Motorized Side Vent w/ Thermostat & Screens', price: 8085.00, sqft: 0, weight: 80, active: true },
  { id: 'sv-13', category: 'Side Vents', description: '13 Bay Motorized Side Vent w/ Thermostat & Screens', price: 8415.00, sqft: 0, weight: 85, active: true },
  { id: 'sv-14', category: 'Side Vents', description: '14 Bay Motorized Side Vent w/ Thermostat & Screens', price: 8761.50, sqft: 0, weight: 92.5, active: true },

  // --- Greenhouse Add-ons ---
  { id: 'ga-haf', category: 'Greenhouse Add-ons', description: 'Horizontal Air Flow Fan (HAF Fan)', price: 475.00, sqft: 0, weight: 10, active: true },
  { id: 'ga-fan12', category: 'Greenhouse Add-ons', description: '12" Powered Vent Fan 850cfm w/ Intake & Exhaust Louvers', price: 1850.00, sqft: 0, weight: 25, active: true },
  { id: 'ga-fan16', category: 'Greenhouse Add-ons', description: '16" Powered Vent Fan 2000cfm w/ Intake & Exhaust Louvers', price: 2050.00, sqft: 0, weight: 30, active: true },
  { id: 'ga-fan20', category: 'Greenhouse Add-ons', description: '20" Powered Vent Fan 3250cfm w/ Intake & Exhaust Louvers', price: 2350.00, sqft: 0, weight: 35, active: true },
  { id: 'ga-fan24', category: 'Greenhouse Add-ons', description: '24" Powered Vent Fan 3475cfm w/ Intake & Exhaust Louvers', price: 2550.00, sqft: 0, weight: 40, active: true },
  { id: 'ga-crest', category: 'Greenhouse Add-ons', description: 'Cresting & Finials with Mounting Hardware, per Bay', price: 250.00, sqft: 0, weight: 4, active: true },
  { id: 'ga-water', category: 'Greenhouse Add-ons', description: 'Watering System Only. Good for four (4) 3\'x8\' Benches', price: 1340.00, sqft: 0, weight: 15, active: true },
  { id: 'ga-bench34', category: 'Greenhouse Add-ons', description: '3\'x4\' Polytop Plant Bench', price: 600.00, sqft: 0, weight: 20, active: true },
  { id: 'ga-bench38', category: 'Greenhouse Add-ons', description: '3\'x8\' Polytop Plant Bench', price: 1140.00, sqft: 0, weight: 35, active: true },
  { id: 'ga-bench-exp', category: 'Greenhouse Add-ons', description: '3\'x8\' Expanded Metal Top Bench', price: 1140.00, sqft: 0, weight: 40, active: true },
  { id: 'ga-mister', category: 'Greenhouse Add-ons', description: 'Additional Misters', price: 125.00, sqft: 0, weight: 2, active: true },
  { id: 'ga-heater', category: 'Greenhouse Add-ons', description: 'Heater Based on BTU Needed', price: 2650.00, sqft: 0, weight: 45, active: true },
  { id: 'ga-evap', category: 'Greenhouse Add-ons', description: 'Evap Cooler Based on BTU Needed', price: 3525.00, sqft: 0, weight: 60, active: true },

  // --- Janco Roll-Up Slat Shades: Lean-To GGS Mill ---
  { id: 'js-ltm-4', category: 'Janco Slat Shades', description: '4 Bays Lean-To GGS Mill Finish', price: 1225.00, sqft: 0, weight: 12, active: true },
  { id: 'js-ltm-5', category: 'Janco Slat Shades', description: '5 Bays Lean-To GGS Mill Finish', price: 1480.50, sqft: 0, weight: 15, active: true },
  { id: 'js-ltm-6', category: 'Janco Slat Shades', description: '6 Bays Lean-To GGS Mill Finish', price: 1736.00, sqft: 0, weight: 18, active: true },
  { id: 'js-ltm-7', category: 'Janco Slat Shades', description: '7 Bays Lean-To GGS Mill Finish', price: 1991.50, sqft: 0, weight: 21, active: true },
  { id: 'js-ltm-8', category: 'Janco Slat Shades', description: '8 Bays Lean-To GGS Mill Finish', price: 2247.00, sqft: 0, weight: 24, active: true },
  { id: 'js-ltm-9', category: 'Janco Slat Shades', description: '9 Bays Lean-To GGS Mill Finish', price: 2502.50, sqft: 0, weight: 27, active: true },
  { id: 'js-ltm-10', category: 'Janco Slat Shades', description: '10 Bays Lean-To GGS Mill Finish', price: 2758.00, sqft: 0, weight: 30, active: true },
  { id: 'js-ltm-11', category: 'Janco Slat Shades', description: '11 Bays Lean-To GGS Mill Finish', price: 3013.50, sqft: 0, weight: 33, active: true },

  // --- Janco Roll-Up Slat Shades: Lean-To GGS Bz or Wt ---
  { id: 'js-ltb-4', category: 'Janco Slat Shades', description: '4 Bays Lean-To GGS Bz or Wt', price: 2143.75, sqft: 0, weight: 12, active: true },
  { id: 'js-ltb-5', category: 'Janco Slat Shades', description: '5 Bays Lean-To GGS Bz or Wt', price: 2590.88, sqft: 0, weight: 15, active: true },
  { id: 'js-ltb-6', category: 'Janco Slat Shades', description: '6 Bays Lean-To GGS Bz or Wt', price: 3038.00, sqft: 0, weight: 18, active: true },
  { id: 'js-ltb-7', category: 'Janco Slat Shades', description: '7 Bays Lean-To GGS Bz or Wt', price: 3485.13, sqft: 0, weight: 21, active: true },
  { id: 'js-ltb-8', category: 'Janco Slat Shades', description: '8 Bays Lean-To GGS Bz or Wt', price: 3932.25, sqft: 0, weight: 24, active: true },
  { id: 'js-ltb-9', category: 'Janco Slat Shades', description: '9 Bays Lean-To GGS Bz or Wt', price: 4379.38, sqft: 0, weight: 27, active: true },
  { id: 'js-ltb-10', category: 'Janco Slat Shades', description: '10 Bays Lean-To GGS Bz or Wt', price: 4826.50, sqft: 0, weight: 30, active: true },
  { id: 'js-ltb-11', category: 'Janco Slat Shades', description: '11 Bays Lean-To GGS Bz or Wt', price: 5273.63, sqft: 0, weight: 33, active: true },

  // --- Janco Roll-Up Slat Shades: EvenSpan GGS Mill ---
  { id: 'js-esm-4', category: 'Janco Slat Shades', description: '4 Bays EvenSpan GGS Mill', price: 2450.00, sqft: 0, weight: 24, active: true },
  { id: 'js-esm-5', category: 'Janco Slat Shades', description: '5 Bays EvenSpan GGS Mill', price: 2961.00, sqft: 0, weight: 30, active: true },
  { id: 'js-esm-6', category: 'Janco Slat Shades', description: '6 Bays EvenSpan GGS Mill', price: 3472.00, sqft: 0, weight: 36, active: true },
  { id: 'js-esm-7', category: 'Janco Slat Shades', description: '7 Bays EvenSpan GGS Mill', price: 3983.00, sqft: 0, weight: 42, active: true },
  { id: 'js-esm-8', category: 'Janco Slat Shades', description: '8 Bays EvenSpan GGS Mill', price: 4494.00, sqft: 0, weight: 48, active: true },
  { id: 'js-esm-9', category: 'Janco Slat Shades', description: '9 Bays EvenSpan GGS Mill', price: 5005.00, sqft: 0, weight: 54, active: true },
  { id: 'js-esm-10', category: 'Janco Slat Shades', description: '10 Bays EvenSpan GGS Mill', price: 5516.00, sqft: 0, weight: 60, active: true },
  { id: 'js-esm-11', category: 'Janco Slat Shades', description: '11 Bays EvenSpan GGS Mill', price: 6027.00, sqft: 0, weight: 66, active: true },

  // --- Janco Roll-Up Slat Shades: EvenSpan GGS Bz or Wt ---
  { id: 'js-esb-4', category: 'Janco Slat Shades', description: '4 Bays EvenSpan GGS Bz or Wt', price: 4287.50, sqft: 0, weight: 24, active: true },
  { id: 'js-esb-5', category: 'Janco Slat Shades', description: '5 Bays EvenSpan GGS Bz or Wt', price: 5181.75, sqft: 0, weight: 30, active: true },
  { id: 'js-esb-6', category: 'Janco Slat Shades', description: '6 Bays EvenSpan GGS Bz or Wt', price: 6076.00, sqft: 0, weight: 36, active: true },
  { id: 'js-esb-7', category: 'Janco Slat Shades', description: '7 Bays EvenSpan GGS Bz or Wt', price: 6970.25, sqft: 0, weight: 42, active: true },
  { id: 'js-esb-8', category: 'Janco Slat Shades', description: '8 Bays EvenSpan GGS Bz or Wt', price: 7864.50, sqft: 0, weight: 48, active: true },
  { id: 'js-esb-9', category: 'Janco Slat Shades', description: '9 Bays EvenSpan GGS Bz or Wt', price: 8758.75, sqft: 0, weight: 54, active: true },
  { id: 'js-esb-10', category: 'Janco Slat Shades', description: '10 Bays EvenSpan GGS Bz or Wt', price: 9653.00, sqft: 0, weight: 60, active: true },
  { id: 'js-esb-11', category: 'Janco Slat Shades', description: '11 Bays EvenSpan GGS Bz or Wt', price: 10547.25, sqft: 0, weight: 66, active: true },
];

export const INITIAL_REPS = [
  {
    id: 'rep-mike',
    name: 'Mike Keefner',
    title: 'Regional Sales Manager',
    ext: '114',
    direct: '843-436-2152',
    email: 'Mike@floriangreenhouse.com',
    role: 'admin',
    password: 'admin', // Demo local password only; Supabase uses real Auth
  },
  {
    id: 'rep-sales',
    name: 'Sales Representative',
    title: 'Parts Sales Specialist',
    ext: '102',
    direct: '843-436-2100',
    email: 'parts@floriangreenhouse.com',
    role: 'rep',
    password: 'sales',
  },
];
