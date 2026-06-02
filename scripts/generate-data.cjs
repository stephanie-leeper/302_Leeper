'use strict'

// ─── Data Generation Script ──────────────────────────────────────────────────
// Run with: node scripts/generate-data.cjs
// Outputs:  src/data/jeans_sales_data.json

const fs = require('fs')
const path = require('path')

// ── SKU Definitions ──────────────────────────────────────────────────────────
const skus = [
  { id: 'SKU-001', name: 'Classic Slim Straight',  price:  40, baseOnline: 28, baseInstore: 22 },
  { id: 'SKU-002', name: 'Relaxed Fit Everyday',   price:  52, baseOnline: 23, baseInstore: 18 },
  { id: 'SKU-003', name: 'High-Rise Skinny',        price:  65, baseOnline: 20, baseInstore: 16 },
  { id: 'SKU-004', name: 'Athletic Taper',          price:  75, baseOnline: 17, baseInstore: 13 },
  { id: 'SKU-005', name: 'Wide Leg Trouser',        price:  88, baseOnline: 14, baseInstore: 11 },
  { id: 'SKU-006', name: 'Distressed Bootcut',      price:  98, baseOnline: 12, baseInstore:  9 },
  { id: 'SKU-007', name: 'Premium Raw Selvedge',    price: 125, baseOnline:  8, baseInstore:  6 },
  { id: 'SKU-008', name: 'Designer Slim Taper',     price: 150, baseOnline:  5, baseInstore:  4 },
]

// ── Promo Code Events (single day — online spike) ────────────────────────────
const promoCodeEvents = [
  { date: '2024-01-10', code: 'NEWYR20',  discount: 20, skus: ['SKU-001','SKU-002','SKU-003','SKU-004'] },
  { date: '2024-02-12', code: 'LOVE25',   discount: 25, skus: ['SKU-002','SKU-003','SKU-004','SKU-005'] },
  { date: '2024-03-15', code: 'SPRING20', discount: 20, skus: ['SKU-001','SKU-002','SKU-003','SKU-004','SKU-005'] },
  { date: '2024-04-20', code: 'EARTH15',  discount: 15, skus: ['SKU-005','SKU-006','SKU-007','SKU-008'] },
  { date: '2024-05-10', code: 'MOM30',    discount: 30, skus: ['SKU-001','SKU-002','SKU-003','SKU-004'] },
  { date: '2024-06-15', code: 'SUMMER25', discount: 25, skus: ['SKU-001','SKU-002','SKU-003','SKU-004','SKU-005'] },
]

// ── In-Store Sale Events (multi-day — sustained instore lift) ────────────────
const instoreSaleEvents = [
  { start: '2024-01-18', end: '2024-01-22', discount: 15, skus: ['SKU-001','SKU-002','SKU-003','SKU-004','SKU-005','SKU-006'] },
  { start: '2024-02-28', end: '2024-03-03', discount: 20, skus: ['SKU-003','SKU-004','SKU-005','SKU-006'] },
  { start: '2024-04-05', end: '2024-04-09', discount: 25, skus: ['SKU-001','SKU-002','SKU-003','SKU-004','SKU-005','SKU-006','SKU-007'] },
  { start: '2024-05-22', end: '2024-05-26', discount: 30, skus: ['SKU-001','SKU-002','SKU-003','SKU-004','SKU-005','SKU-006'] },
]

// ── Helpers ───────────────────────────────────────────────────────────────────
function dateRange(start, end) {
  const dates = []
  const d = new Date(start + 'T00:00:00Z')
  const last = new Date(end + 'T00:00:00Z')
  while (d <= last) {
    dates.push(d.toISOString().split('T')[0])
    d.setUTCDate(d.getUTCDate() + 1)
  }
  return dates
}

// Deterministic seeded PRNG (mulberry32)
function makeRand(seed) {
  let s = seed >>> 0
  return function () {
    s += 0x6d2b79f5
    let t = Math.imul(s ^ (s >>> 15), s | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = makeRand(42)

// ── Build per-day-per-SKU promo lookup ───────────────────────────────────────
function buildLookup() {
  const lookup = {}

  for (const e of promoCodeEvents) {
    for (const skuId of e.skus) {
      const key = `${e.date}_${skuId}`
      if (!lookup[key]) lookup[key] = { promo_code_sent: false, instore_sale_active: false, promo_code: null, discount_pct: 0 }
      lookup[key].promo_code_sent = true
      lookup[key].promo_code = e.code
      lookup[key].discount_pct = e.discount
    }
  }

  for (const e of instoreSaleEvents) {
    for (const date of dateRange(e.start, e.end)) {
      for (const skuId of e.skus) {
        const key = `${date}_${skuId}`
        if (!lookup[key]) lookup[key] = { promo_code_sent: false, instore_sale_active: false, promo_code: null, discount_pct: 0 }
        lookup[key].instore_sale_active = true
        lookup[key].discount_pct = Math.max(lookup[key].discount_pct, e.discount)
      }
    }
  }

  return lookup
}

// ── Promo lift multipliers (story: mid-tier most sensitive, online≠instore) ──
function getMultipliers(price, isPromoCode, isInstoreSale) {
  const isMid     = price >= 65 && price <= 98
  const isPremium = price >= 125
  let onlineMult  = 1.0
  let instoreMult = 1.0

  if (isPromoCode) {
    // Digital code → same-day online spike; in-store barely moves
    onlineMult *= isMid ? 2.8 : isPremium ? 1.4 : 2.2
  }
  if (isInstoreSale) {
    // In-store event → sustained in-store lift; online barely moves
    instoreMult *= isMid ? 2.4 : isPremium ? 1.5 : 2.0
  }

  return { onlineMult, instoreMult }
}

// ── Generate records ──────────────────────────────────────────────────────────
const lookup   = buildLookup()
const allDates = dateRange('2024-01-01', '2024-06-30')
const records  = []

// Seasonal multipliers by month (Jan–Jun)
const seasonMult = [1.0, 1.0, 1.1, 1.15, 1.2, 1.1]

for (const date of allDates) {
  const d         = new Date(date + 'T00:00:00Z')
  const dow       = d.getUTCDay()
  const isWeekend = dow === 0 || dow === 6
  const wkMult    = isWeekend ? 1.35 : 1.0
  const sMult     = seasonMult[d.getUTCMonth()]

  for (const sku of skus) {
    const key   = `${date}_${sku.id}`
    const promo = lookup[key] || { promo_code_sent: false, instore_sale_active: false, promo_code: null, discount_pct: 0 }
    const { onlineMult, instoreMult } = getMultipliers(sku.price, promo.promo_code_sent, promo.instore_sale_active)

    // ±15% noise
    const noiseOnline  = 0.85 + rand() * 0.30
    const noiseInstore = 0.85 + rand() * 0.30

    records.push({
      date,
      sku: sku.id,
      product_name: sku.name,
      price: sku.price,
      online_units_sold:  Math.max(1, Math.round(sku.baseOnline  * wkMult * sMult * noiseOnline  * onlineMult)),
      instore_units_sold: Math.max(1, Math.round(sku.baseInstore * wkMult * sMult * noiseInstore * instoreMult)),
      promo_code_sent:     promo.promo_code_sent,
      instore_sale_active: promo.instore_sale_active,
      promo_code:   promo.promo_code,
      discount_pct: promo.discount_pct,
    })
  }
}

// ── Write output ──────────────────────────────────────────────────────────────
const outDir  = path.join(__dirname, '..', 'src', 'data')
const outFile = path.join(outDir, 'jeans_sales_data.json')

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(outFile, JSON.stringify(records, null, 2))
console.log(`✓ Generated ${records.length} records → ${outFile}`)
