<script setup lang="ts">
defineProps<{
  skuId: string
  skuName: string
  price: number
  color: string
  summary: { total: number; avgDailyOnline: number; avgDailyInstore: number; promoLift: number }
}>()
</script>

<template>
  <v-card flat border class="kpi-card pa-4">
    <!-- Header -->
    <div class="d-flex align-center mb-2">
      <div class="color-swatch mr-2" :style="{ backgroundColor: color }" />
      <span class="text-caption text-medium-emphasis font-weight-medium">{{ skuId }}</span>
      <v-spacer />
      <v-chip size="x-small" variant="tonal" color="secondary">${{ price }}</v-chip>
    </div>

    <!-- SKU Name -->
    <div class="sku-name text-body-2 font-weight-medium mb-3">{{ skuName }}</div>

    <!-- Metrics -->
    <div class="d-flex flex-column" style="gap: 8px;">
      <div class="metric-row">
        <span class="text-caption text-medium-emphasis">Total Units</span>
        <span class="text-body-2 font-weight-bold">{{ summary.total.toLocaleString() }}</span>
      </div>

      <!-- Avg Daily split -->
      <div class="divider" />
      <div class="metric-row">
        <span class="text-caption text-medium-emphasis">Avg Daily · Online</span>
        <span class="text-body-2 font-weight-bold">{{ summary.avgDailyOnline }}</span>
      </div>
      <div class="metric-row">
        <span class="text-caption text-medium-emphasis">Avg Daily · In-Store</span>
        <span class="text-body-2 font-weight-bold">{{ summary.avgDailyInstore }}</span>
      </div>
      <div class="divider" />

      <div class="metric-row">
        <span class="text-caption text-medium-emphasis">Promo Lift</span>
        <v-chip
          size="x-small"
          :color="summary.promoLift >= 0 ? 'success' : 'error'"
          variant="tonal"
        >
          {{ summary.promoLift >= 0 ? '+' : '' }}{{ summary.promoLift }}%
        </v-chip>
      </div>
    </div>
  </v-card>
</template>

<style scoped>
.kpi-card {
  height: 100%;
  transition: box-shadow 0.15s ease;
}
.kpi-card:hover {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08) !important;
}
.color-swatch {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  flex-shrink: 0;
}
.divider {
  height: 1px;
  background: #f1f5f9;
  margin: 2px 0;
}
.sku-name {
  line-height: 1.3;
  color: #1e293b;
}
.metric-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
