export interface SalesRecord {
  date: string
  sku: string
  product_name: string
  price: number
  online_units_sold: number
  instore_units_sold: number
  promo_code_sent: boolean
  instore_sale_active: boolean
  promo_code: string | null
  discount_pct: number
}

export type Channel = 'online' | 'instore' | 'combined'

export const SKU_LIST = [
  { id: 'SKU-001', name: 'Classic Slim Straight', price: 40 },
  { id: 'SKU-002', name: 'Relaxed Fit Everyday', price: 52 },
  { id: 'SKU-003', name: 'High-Rise Skinny', price: 65 },
  { id: 'SKU-004', name: 'Athletic Taper', price: 75 },
  { id: 'SKU-005', name: 'Wide Leg Trouser', price: 88 },
  { id: 'SKU-006', name: 'Distressed Bootcut', price: 98 },
  { id: 'SKU-007', name: 'Premium Raw Selvedge', price: 125 },
  { id: 'SKU-008', name: 'Designer Slim Taper', price: 150 },
] as const

// Cohesive Tableau-inspired palette — distinguishable but not garish
export const SKU_COLORS: Record<string, string> = {
  'SKU-001': '#4e79a7',
  'SKU-002': '#f28e2b',
  'SKU-003': '#e15759',
  'SKU-004': '#76b7b2',
  'SKU-005': '#59a14f',
  'SKU-006': '#edc948',
  'SKU-007': '#b07aa1',
  'SKU-008': '#ff9da7',
}

/** Extract all unique sorted dates from the dataset */
export function getAllDates(data: SalesRecord[]): string[] {
  return [...new Set(data.map((r) => r.date))].sort()
}

/** Find dates where any promo code was sent */
export function getPromoCodeDates(data: SalesRecord[]): string[] {
  return [...new Set(data.filter((r) => r.promo_code_sent).map((r) => r.date))].sort()
}

/** Find contiguous date ranges of in-store sale activity */
export function getInstoreSaleRanges(data: SalesRecord[]): { start: string; end: string }[] {
  const dates = [...new Set(data.filter((r) => r.instore_sale_active).map((r) => r.date))].sort()
  if (!dates.length) return []

  const ranges: { start: string; end: string }[] = []
  let rangeStart = dates[0]
  let prev = dates[0]

  for (let i = 1; i < dates.length; i++) {
    const curr = dates[i]
    const nextDay = new Date(prev)
    nextDay.setDate(nextDay.getDate() + 1)
    if (nextDay.toISOString().split('T')[0] !== curr) {
      ranges.push({ start: rangeStart, end: prev })
      rangeStart = curr
    }
    prev = curr
  }
  ranges.push({ start: rangeStart, end: prev })
  return ranges
}

/** Compute KPI summary for a single SKU */
export function getSkuSummary(data: SalesRecord[], skuId: string) {
  const records = data.filter((r) => r.sku === skuId)
  const n = records.length || 1

  const totalOnline  = records.reduce((s, r) => s + r.online_units_sold,  0)
  const totalInstore = records.reduce((s, r) => s + r.instore_units_sold, 0)
  const total = totalOnline + totalInstore

  const avgDailyOnline  = Math.round(totalOnline  / n)
  const avgDailyInstore = Math.round(totalInstore / n)

  const promoRecords = records.filter((r) => r.promo_code_sent || r.instore_sale_active)
  const baseRecords  = records.filter((r) => !r.promo_code_sent && !r.instore_sale_active)

  const promoAvg = promoRecords.length
    ? promoRecords.reduce((s, r) => s + r.online_units_sold + r.instore_units_sold, 0) /
      promoRecords.length
    : 0
  const baseAvg = baseRecords.length
    ? baseRecords.reduce((s, r) => s + r.online_units_sold + r.instore_units_sold, 0) /
      baseRecords.length
    : 1

  const promoLift = Math.round(((promoAvg - baseAvg) / baseAvg) * 100)
  return { total, avgDailyOnline, avgDailyInstore, promoLift }
}
