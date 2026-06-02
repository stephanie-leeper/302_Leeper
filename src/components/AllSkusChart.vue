<script setup lang="ts">
import { computed } from 'vue'
import { Line } from 'vue-chartjs'
import type { SalesRecord, Channel } from '../types'
import { SKU_LIST, SKU_COLORS, getAllDates, getPromoCodeDates, getInstoreSaleRanges } from '../types'

const props = defineProps<{
  data: SalesRecord[]
  channel: Channel
  priceRange: [number, number]
  showPromoOverlay: boolean
}>()

// ── Derived data ──────────────────────────────────────────────────────────────
const visibleSkus = computed(() =>
  SKU_LIST.filter((s) => s.price >= props.priceRange[0] && s.price <= props.priceRange[1]),
)

const allDates = computed(() => getAllDates(props.data))
const promoCodeDates = computed(() => getPromoCodeDates(props.data))
const instoreSaleRanges = computed(() => getInstoreSaleRanges(props.data))

function getUnits(r: SalesRecord): number {
  if (props.channel === 'online') return r.online_units_sold
  if (props.channel === 'instore') return r.instore_units_sold
  return r.online_units_sold + r.instore_units_sold
}

// ── Chart Data ────────────────────────────────────────────────────────────────
const chartData = computed(() => {
  const datasets = visibleSkus.value.map((sku) => {
    const byDate = new Map<string, SalesRecord>(
      props.data.filter((r) => r.sku === sku.id).map((r) => [r.date, r]),
    )
    return {
      label: `${sku.name} ($${sku.price})`,
      data: allDates.value.map((d: string) => {
        const r = byDate.get(d)
        return r ? getUnits(r) : 0
      }),
      borderColor: SKU_COLORS[sku.id],
      backgroundColor: SKU_COLORS[sku.id] + '18',
      borderWidth: 1.5,
      pointRadius: 0,
      pointHoverRadius: 4,
      tension: 0.3,
    }
  })
  return { labels: allDates.value, datasets }
})

// ── Annotations ───────────────────────────────────────────────────────────────
const annotations = computed(() => {
  if (!props.showPromoOverlay) return {}
  const result: Record<string, unknown> = {}

  // Promo code days → dashed vertical line
  promoCodeDates.value.forEach((date: string, i: number) => {
    result[`code_${i}`] = {
      type: 'line',
      xMin: date,
      xMax: date,
      borderColor: 'rgba(37, 99, 235, 0.55)',
      borderWidth: 1.5,
      borderDash: [5, 3],
      label: {
        display: true,
        content: 'Promo',
        position: 'start',
        yAdjust: -4,
        backgroundColor: 'rgba(37, 99, 235, 0.80)',
        color: '#fff',
        font: { size: 9, weight: 'normal' },
        padding: { x: 4, y: 2 },
      },
    }
  })

  // In-store sale periods → shaded band
  instoreSaleRanges.value.forEach((range: { start: string; end: string }, i: number) => {
    result[`sale_${i}`] = {
      type: 'box',
      xMin: range.start,
      xMax: range.end,
      backgroundColor: 'rgba(249, 115, 22, 0.07)',
      borderColor: 'rgba(249, 115, 22, 0.35)',
      borderWidth: 1,
      label: {
        display: true,
        content: 'In-Store Sale',
        position: { x: 'start', y: 'start' },
        color: 'rgba(234, 88, 12, 0.85)',
        font: { size: 9, weight: 'normal' },
        padding: { x: 4, y: 2 },
      },
    }
  })

  return result
})

// ── Chart Options ─────────────────────────────────────────────────────────────
const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: true,
  aspectRatio: 3.5,
  interaction: { mode: 'index' as const, intersect: false },
  scales: {
    x: {
      grid: { display: false },
      ticks: {
        maxTicksLimit: 13,
        color: '#94a3b8',
        font: { size: 11 },
        // Format ISO date labels for display
        callback: (_val: string | number, index: number) => {
          const dateStr = allDates.value[index]
          if (!dateStr) return ''
          const d = new Date(dateStr + 'T00:00:00Z')
          return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        },
      },
    },
    y: {
      grid: { color: '#f1f5f9' },
      ticks: { color: '#94a3b8', font: { size: 11 } },
      title: {
        display: true,
        text: 'Units Sold',
        color: '#94a3b8',
        font: { size: 11 },
      },
    },
  },
  plugins: {
    legend: {
      position: 'bottom' as const,
      labels: {
        boxWidth: 10,
        boxHeight: 10,
        padding: 14,
        font: { size: 11 },
        color: '#475569',
      },
    },
    tooltip: {
      backgroundColor: 'rgba(15, 23, 42, 0.85)',
      titleFont: { size: 11 },
      bodyFont: { size: 11 },
      padding: 10,
      itemSort: (a: { raw: unknown }, b: { raw: unknown }) =>
        (b.raw as number) - (a.raw as number),
    },
    annotation: { annotations: annotations.value },
  },
}))
</script>

<template>
  <Line :data="chartData" :options="chartOptions" />
</template>
