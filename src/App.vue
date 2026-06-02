<script setup lang="ts">
import { ref, computed } from 'vue'
import AllSkusChart from './components/AllSkusChart.vue'
import SkuCompareChart from './components/SkuCompareChart.vue'
import KpiCard from './components/KpiCard.vue'
import type { Channel, SalesRecord } from './types'
import { SKU_LIST, SKU_COLORS, getSkuSummary } from './types'
import rawData from './data/jeans_sales_data.json'

const salesData = rawData as SalesRecord[]

// ── View state ─────────────────────────────────────────────────────────────────
const activeTab        = ref<'overview' | 'compare'>('overview')
const channel          = ref<Channel>('combined')
const priceRange       = ref<[number, number]>([40, 150])
const showPromoOverlay = ref(true)
const sku1             = ref('SKU-003')
const sku2             = ref('SKU-006')

// ── SKU dropdown options ───────────────────────────────────────────────────────
const skuOptions = SKU_LIST.map((s) => ({
  value: s.id,
  label: `${s.id} — ${s.name} ($${s.price})`,
}))

// ── KPI cards filtered by price range ─────────────────────────────────────────
const filteredSkus = computed(() =>
  SKU_LIST.filter((s) => s.price >= priceRange.value[0] && s.price <= priceRange.value[1]),
)

// ── Safe computed accessors for comparison view ────────────────────────────────
const sku1Meta = computed(() => SKU_LIST.find((s) => s.id === sku1.value) ?? SKU_LIST[0])
const sku2Meta = computed(() => SKU_LIST.find((s) => s.id === sku2.value) ?? SKU_LIST[0])
</script>

<template>
  <v-app>
    <!-- ── App Bar ─────────────────────────────────────────────────────────── -->
    <v-app-bar flat elevation="0" border="b" color="white" height="56">
      <v-container fluid class="d-flex align-center px-6 py-0" style="height:100%;">
        <span class="dashboard-title">Promo Impact on Jeans Sales</span>
        <v-chip class="ml-3" size="small" color="primary" variant="tonal" style="font-family: Raleway, sans-serif;">
          6-Month Analysis · Jan – Jun 2024
        </v-chip>
        <v-spacer />
        <span class="text-caption text-medium-emphasis">Category Buyer Dashboard</span>
      </v-container>
    </v-app-bar>

    <!-- ── Main ───────────────────────────────────────────────────────────── -->
    <v-main style="background: #f8fafc;">
      <v-container fluid class="pa-6">

        <!-- ── Tabs ─────────────────────────────────────────────────────── -->
        <v-tabs v-model="activeTab" color="primary" class="mb-4" density="compact">
          <v-tab value="overview">
            <v-icon start size="16">mdi-chart-line</v-icon>
            All SKUs Overview
          </v-tab>
          <v-tab value="compare">
            <v-icon start size="16">mdi-compare-horizontal</v-icon>
            SKU Comparison
          </v-tab>
        </v-tabs>

        <!-- ── Controls Bar ──────────────────────────────────────────────── -->
        <v-card flat border class="mb-5 px-5 py-4">
          <v-row align="center" no-gutters style="gap: 24px; flex-wrap: wrap;">

            <!-- Channel toggle -->
            <v-col cols="auto">
              <div class="control-label">Channel</div>
              <v-btn-toggle
                v-model="channel"
                mandatory
                density="compact"
                color="primary"
                variant="outlined"
                rounded="lg"
              >
                <v-btn value="combined" size="small">Combined</v-btn>
                <v-btn value="online"   size="small">Online</v-btn>
                <v-btn value="instore"  size="small">In-Store</v-btn>
              </v-btn-toggle>
            </v-col>

            <!-- Price range slider (overview only) -->
            <v-col v-if="activeTab === 'overview'" cols="12" md="3">
              <div class="control-label">
                Price Range: <strong>${{ priceRange[0] }}</strong> – <strong>${{ priceRange[1] }}</strong>
              </div>
              <v-range-slider
                v-model="priceRange"
                :min="40"
                :max="150"
                :step="1"
                hide-details
                density="compact"
                color="primary"
                thumb-size="14"
                style="margin-top: 4px;"
              />
            </v-col>

            <!-- Promo overlay toggle -->
            <v-col cols="auto" class="ml-auto">
              <v-switch
                v-model="showPromoOverlay"
                label="Show Promo Events"
                hide-details
                density="compact"
                inset
                color="primary"
              />
            </v-col>

          </v-row>
        </v-card>

        <!-- ════════════════════════════════════════════════════════════════ -->
        <!-- ALL SKUs OVERVIEW                                                -->
        <!-- ════════════════════════════════════════════════════════════════ -->
        <template v-if="activeTab === 'overview'">

          <!-- Chart card -->
          <v-card flat border class="mb-5 pa-5">
            <div class="section-title mb-1">All SKUs — Daily Sales Volume</div>
            <div class="section-subtitle mb-4">
              Portfolio view across the full 6-month window.
              <template v-if="showPromoOverlay">
                <span class="promo-key promo-key--code">│ dashed line</span> = promo code day &nbsp;
                <span class="promo-key promo-key--sale">▓</span> = in-store sale period.
              </template>
            </div>
            <AllSkusChart
              :data="salesData"
              :channel="channel"
              :price-range="priceRange"
              :show-promo-overlay="showPromoOverlay"
            />
          </v-card>

          <!-- Insight callouts -->
          <v-row class="mb-5">
            <v-col cols="12" md="4">
              <v-card flat border class="pa-4 insight-card">
                <div class="d-flex align-center mb-1">
                  <v-icon color="primary" size="18" class="mr-2">mdi-lightning-bolt</v-icon>
                  <span class="text-caption font-weight-bold text-uppercase" style="letter-spacing:.08em;">Digital Promo</span>
                </div>
                <div class="text-body-2">Same-day online spike averaging <strong>~2.4×</strong> lift on send day. In-store traffic is largely unaffected.</div>
              </v-card>
            </v-col>
            <v-col cols="12" md="4">
              <v-card flat border class="pa-4 insight-card">
                <div class="d-flex align-center mb-1">
                  <v-icon color="warning" size="18" class="mr-2">mdi-store</v-icon>
                  <span class="text-caption font-weight-bold text-uppercase" style="letter-spacing:.08em;">In-Store Sale</span>
                </div>
                <div class="text-body-2">Sustained lift over <strong>3–5 days</strong>, not just day one. Online sales remain flat during in-store events.</div>
              </v-card>
            </v-col>
            <v-col cols="12" md="4">
              <v-card flat border class="pa-4 insight-card">
                <div class="d-flex align-center mb-1">
                  <v-icon color="success" size="18" class="mr-2">mdi-tag-multiple</v-icon>
                  <span class="text-caption font-weight-bold text-uppercase" style="letter-spacing:.08em;">Price Sensitivity</span>
                </div>
                <div class="text-body-2">Mid-tier SKUs (<strong>$65–$98</strong>) show the highest promo response. Premium SKUs ($125+) are largely discount-resistant.</div>
              </v-card>
            </v-col>
          </v-row>

          <!-- KPI Cards -->
          <div class="section-title mb-3">SKU Summary Cards</div>
          <v-row>
            <v-col
              v-for="sku in filteredSkus"
              :key="sku.id"
              cols="12"
              sm="6"
              md="3"
            >
              <KpiCard
                :sku-id="sku.id"
                :sku-name="sku.name"
                :price="sku.price"
                :color="SKU_COLORS[sku.id]"
                :summary="getSkuSummary(salesData, sku.id)"
              />
            </v-col>
          </v-row>

        </template>

        <!-- ════════════════════════════════════════════════════════════════ -->
        <!-- SKU COMPARISON                                                   -->
        <!-- ════════════════════════════════════════════════════════════════ -->
        <template v-if="activeTab === 'compare'">

          <v-card flat border class="pa-5">
            <div class="section-title mb-1">Head-to-Head SKU Comparison</div>
            <div class="section-subtitle mb-4">
              Select two SKUs to compare their promo response side by side. Solid line = online; dashed line = in-store.
            </div>

            <!-- SKU selectors -->
            <v-row class="mb-5">
              <v-col cols="12" sm="5">
                <v-select
                  v-model="sku1"
                  :items="skuOptions"
                  item-title="label"
                  item-value="value"
                  label="SKU 1"
                  variant="outlined"
                  density="compact"
                  hide-details
                  color="primary"
                />
              </v-col>
              <v-col cols="12" sm="5">
                <v-select
                  v-model="sku2"
                  :items="skuOptions"
                  item-title="label"
                  item-value="value"
                  label="SKU 2"
                  variant="outlined"
                  density="compact"
                  hide-details
                  color="secondary"
                />
              </v-col>
            </v-row>

            <SkuCompareChart
              :data="salesData"
              :sku1="sku1"
              :sku2="sku2"
              :channel="channel"
              :show-promo-overlay="showPromoOverlay"
            />

            <!-- Comparison KPI cards -->
            <v-row class="mt-5">
              <v-col cols="12" sm="6" md="3">
                <KpiCard
                  :sku-id="sku1"
                  :sku-name="sku1Meta.name"
                  :price="sku1Meta.price"
                  :color="SKU_COLORS[sku1]"
                  :summary="getSkuSummary(salesData, sku1)"
                />
              </v-col>
              <v-col cols="12" sm="6" md="3">
                <KpiCard
                  :sku-id="sku2"
                  :sku-name="sku2Meta.name"
                  :price="sku2Meta.price"
                  :color="SKU_COLORS[sku2]"
                  :summary="getSkuSummary(salesData, sku2)"
                />
              </v-col>
            </v-row>
          </v-card>

        </template>
      </v-container>
    </v-main>
  </v-app>
</template>

<style>
/* Global font override */
* {
  font-family: 'Raleway', sans-serif !important;
}
</style>

<style scoped>
.dashboard-title {
  font-family: 'Raleway', sans-serif;
  font-weight: 700;
  font-size: 1.05rem;
  color: #1e40af;
  letter-spacing: -0.01em;
}

.section-title {
  font-family: 'Raleway', sans-serif;
  font-weight: 600;
  font-size: 0.95rem;
  color: #1e293b;
}

.section-subtitle {
  font-size: 0.82rem;
  color: #64748b;
  line-height: 1.5;
}

.control-label {
  font-size: 0.75rem;
  color: #94a3b8;
  margin-bottom: 6px;
}

.insight-card {
  height: 100%;
  background: #fafbfc;
}

.promo-key {
  font-size: 0.78rem;
  font-weight: 600;
}
.promo-key--code {
  color: rgba(37, 99, 235, 0.7);
}
.promo-key--sale {
  color: rgba(249, 115, 22, 0.6);
}
</style>
