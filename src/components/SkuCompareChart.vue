<script setup lang="ts">
import { computed } from 'vue'
import { Line } from 'vue-chartjs'
import type { SalesRecord, Channel } from '../types'
import { SKU_LIST, SKU_COLORS, getAllDates, getPromoCodeDates, getInstoreSaleRanges } from '../types'

const props = defineProps<{
  data: SalesRecord[]
  sku1: string
  sku2: string
  channel: Channel
  showPromoOverlay: boolean
}>()

const skuMeta = (id: string) => SKU_LIST.find((s) => s.id === id)!

// ── Scoped data helpers ────────────────────────────────────────────────────────
const allDates = computed(() => getAllDates(props.data))

const promoCodeDates = computed(() =>
  getPromoCodeDates(
    props.data.filter((r: SalesRecord) => r.sku === props.sku1 || r.sku === props.sku2),
  ),
)

const instoreSaleRanges = computed(() =>
  getInstoreSaleRanges(
    props.data.filter((r: SalesRecord) => r.sku === props.sku1 || r.sku === props.sku2),
  ),
)

// ── Build one dataset for a SKU + channel type ────────────────────────────────
function buildDataset(skuId: string, type: 'online' | 'instore', colorBase: string) {
  const meta = skuMeta(skuId)
  const byDate = new Map<string, SalesRecord>(
    props.data.filter((r) => r.sku === skuId).map((r) => [r.date, r]),
  )

  return {
    label: `${meta.name} — ${type === 'online' ? 'Online' : 'In-Store'} ($${meta.price})`,
    data: allDates.value.map((d: string) => {
      const r = byDate.get(d)
      if (!r) return 0
      return type === 'online' ? r.online_units_sold : r.instore_units_sold
    }),
    borderColor: colorBase,
    backgroundColor: colorBase + '18',
    borderWidth: type === 'online' ? 2 : 1.5,
    borderDash: type === 'instore' ? [6, 3] : [],
    pointRadius: 0,
    pointHoverRadius: 4,
    tension: 0.3,
  }
}

// ── Chart Data ────────────────────────────────────────────────────────────────
const chartData = computed(() => {
  const color1 = SKU_COLORS[props.sku1]
  const color2 = SKU_COLORS[props.sku2]

  const datasets: ReturnType<typeof buildDataset>[] = []

  if (props.channel === 'online' || props.channel === 'combined') {
    datasets.push(buildDataset(props.sku1, 'online', color1))
    datasets.push(buildDataset(props.sku2, 'online', color2))
  }
  if (props.channel === 'instore' || props.channel === 'combined') {
    datasets.push(buildDataset(props.sku1, 'instore', color1))
    datasets.push(buildDataset(props.sku2, 'instore', color2))
  }

  return { labels: allDates.value, datasets }
})

// ── Annotations ───────────────────────────────────────────────────────────────
const annotations = computed(() => {
  if (!props.showPromoOverlay) return {}
  const result: Record<string, unknown> = {}

  promoCodeDates.value.forEach((date: string, i: number) => {
    result[`code_${i}`] = {
      type: 'line',
      xMin: date,
      xMax: date,
      borderColor: 'rgba(37, 99, 235, 0.40)',
      borderWidth: 1,
      borderDash: [5, 3],
    }
  })

  instoreSaleRanges.value.forEach((range: { start: string; end: string }, i: number) => {
    result[`sale_${i}`] = {
      type: 'box',
      xMin: range.start,
      xMax: range.end,
      backgroundColor: 'rgba(249, 115, 22, 0.07)',
      borderColor: 'rgba(249, 115, 22, 0.3)',
      borderWidth: 1,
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
        // Show dashed pattern in legend for in-store series
        generateLabels: (chart: { data: { datasets: Array<{ label: string; borderColor: string; borderDash?: number[]; borderWidth: number }> }; isDatasetVisible: (i: number) => boolean }) =>
          chart.data.datasets.map((ds, i) => ({
            text: ds.label,
            fillStyle: 'transparent',
            strokeStyle: ds.borderColor,
            lineWidth: ds.borderWidth,
            lineDash: ds.borderDash ?? [],
            hidden: !chart.isDatasetVisible(i),
            datasetIndex: i,
          })),
      },
    },
    tooltip: {
      backgroundColor: 'rgba(15, 23, 42, 0.85)',
      titleFont: { size: 11 },
      bodyFont: { size: 11 },
      padding: 10,
    },
    annotation: { annotations: annotations.value },
  },
}))
</script>

<template>
  <div>
    <!-- Legend key -->
    <div class="d-flex align-center mb-3" style="gap: 24px; font-size: 12px; color: #64748b;">
      <span>Solid line = Online &nbsp;|&nbsp; Dashed line = In-Store</span>
      <span v-if="showPromoOverlay">
        <span style="border-bottom: 1.5px dashed rgba(37,99,235,0.6); display: inline-block; width: 20px; vertical-align: middle;" class="mr-1" />
        Promo code day
      </span>
      <span v-if="showPromoOverlay">
        <span style="background: rgba(249,115,22,0.15); border: 1px solid rgba(249,115,22,0.4); display: inline-block; width: 16px; height: 12px; vertical-align: middle;" class="mr-1" />
        In-store sale period
      </span>
    </div>
    <Line :data="chartData" :options="chartOptions" />
  </div>
</template>
