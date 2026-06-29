## 1. Overview

This project is an interactive data story built for retail category buyers. It explores a question that comes up in every promotional planning meeting: **does promotional activity actually move product, or does it just shift when people were already going to buy?**

Using six months of simulated daily sales data across 8 denim SKUs ($40–$150), the story walks a buyer through the relationship between promotional activity — digital promo code sends and in-store sale events — and sales volume, both online and in-store. The goal is not just to show the data, but to make a clear argument the buyer can take into their next planning conversation.

---

## 2. Business Case

Promotional spend is one of the most debated line items in retail category management. Buyers are regularly asked to justify discounting decisions to merchandising leadership and finance: did the promo drive incremental revenue, or did it cannibalize full-price sales? Did it bring in new customers, or reward people who were going to buy anyway?

Most teams answer these questions with post-hoc Excel analysis — pulling POS data, layering in a promo calendar, and manually looking for lift. It works, but it's slow, hard to share, and doesn't build intuition over time.

An interactive data story changes that. It makes the pattern visible and repeatable. A buyer can walk into a planning meeting, load the story, and show — not just tell — how different SKU tiers respond to different promo types. It builds a shared language between buyers, planners, and leadership around what "lift" actually looks like.

This build is a prototype using invented data. The intent is to demonstrate the design pattern and narrative approach — not to wire up a live data pipeline. The same structure could be applied to real POS exports with minimal changes to the data layer.

---

## 3. Target User

**Primary User: Retail Category Buyer — Apparel / Denim**

This person owns a product category (or a set of SKUs within a category) and is accountable for its sell-through performance. They work with merchandising planners, digital marketing teams, and store operations, and they sit at the intersection of product strategy and promotional execution.

They are analytical but not technical — they live in Excel and vendor portals, not SQL or BI tools. They have strong intuitions about their category and are skeptical of data that doesn't match what they see on the floor or in their weekly sales reports.

**What they care about:**
- Which SKUs are worth promoting — and which ones don't need the discount to sell
- Whether digital and in-store promos are working independently or together
- How long lift actually lasts after a promo ends — the "halo" question
- Price tier sensitivity: do $40 jeans respond differently to a 20% discount than $125 jeans?

**What frustrates them:**
- Data presented as totals without the story behind them
- Charts that require a tutorial to read
- Analyses that don't reflect the messy reality of overlapping promo events
- Tools that aren't useful outside of a data analyst's laptop

**Context of use:** Primarily desktop — this is a planning and review tool, used in meetings and 1:1s with planners. Not mobile-primary, but the layout should not collapse on a tablet.

---

## 4. Stakeholders

| Role | Name | Responsibility |
|---|---|---|
| Product Owner (Client) | [Client PO] | Validates that the story answers the right business question and reflects how buyers actually think |
| Solution Architect | [SA] | Reviews tech approach, data model, and whether the structure supports real data in the future |
| Solution Owner | [SO] | Owns delivery scope and milestone check-ins |
| Designer / Developer | [Your Name] | Story design, data modeling, build, and deployment |

**What this brief needs to do for the team:**
- Give the PO confidence that the narrative arc reflects real buyer decision-making, not just a data display exercise
- Give the SA a clear enough data model to evaluate the scalability path to live POS data
- Give the SO a scope boundary that separates "data story" from "full analytics dashboard"
- Give the designer/developer a clear point of view to design toward — the story, not just the charts

---

## 5. Problem Statement

Retail buyers know that promotions drive sales. What they don't have is a clear, visual way to understand *how much*, *for how long*, *for which SKUs*, and *through which channel*. That gap makes it hard to plan promos with confidence, defend spend decisions upward, or learn from what worked.

This data story makes the pattern visible. It gives a buyer a tool they can use to answer three questions that currently take hours of manual analysis:

1. **Does this promo type actually lift sales, or does it shift timing?**
2. **Which SKUs respond best to discounting — and which ones sell themselves?**
3. **Are online and in-store promos working together, or are they independent levers?**

---

## 6. Goals & Success Criteria

| Goal | How we'll know it's met |
|---|---|
| Tell a clear story, not just display data | A buyer who hasn't seen the tool before can state the central finding within 2 minutes |
| Surface the baseline vs. spike contrast | Non-promo days and promo days are visually distinct without requiring a legend explanation |
| Show SKU-level differentiation | The buyer can identify which price tier is most promo-sensitive from the chart alone |
| Support channel comparison | Online and in-store lift are clearly distinguishable as separate series |
| Feel like a retail planning tool | Visual tone, language, and hierarchy match what a buyer expects from a business tool |
| Usable on a tablet | Layout reflowes without breaking on a ~768px viewport |

---

## 7. Narrative Arc

The story is structured as four beats, each building on the last:

**Beat 1 — Baseline**
What does a normal sales week look like with no promotional activity? Establish the floor so the spike means something.

**Beat 2 — The Spike**
What happens the day a promo code drops? Show the same-day lift in online sales and contrast it with in-store activity (which doesn't move the same way).

**Beat 3 — The Halo**
How long does lift last after a promo ends? In-store sale events drive sustained lift over 3–5 days. Digital codes spike and fade. That difference matters for planning.

**Beat 4 — By SKU**
Which price points respond best? Mid-tier SKUs ($65–$98) show the highest promo sensitivity. Premium SKUs ($125+) are more resistant to discount-driven spikes — buyers need to know this before running a blanket site-wide promo.

---

## 8. Scope

### In Scope
- Single-page interactive data story (no routing, no login)
- All-SKUs overview: all 8 SKUs across the 6-month window
- SKU comparison mode: select up to 2 SKUs side by side
- Channel toggle: online-only, in-store-only, or combined
- Promo overlay: shaded bands on the timeline marking promo periods
- Price range slider: filter the all-SKUs view by tier
- Lift callouts: annotated spikes that surface the key narrative beat
- KPI summary cards per SKU (total units, avg daily sales, promo lift %)
- Simulated 6-month daily dataset as a local JSON file

### Out of Scope
- Live POS or API data connection
- User authentication or saved views
- Export or reporting features
- SKU-level inventory or margin data
- Native mobile app
- More than 8 SKUs or more than 6 months of data in this build

---

## 9. Key Insights the Story Needs to Land

These are the findings the data is designed to support. The design should make each one legible without the user having to calculate it themselves:

- Digital promo codes produce a **same-day spike in online sales** (~2.4x lift on send day) with limited halo
- In-store sale events drive **sustained lift over 3–5 days** — a meaningfully different pattern
- **Online and in-store lift rarely overlap** — promo codes don't move in-store traffic and vice versa
- **Mid-tier SKUs ($65–$98) are the most promo-sensitive** — premium SKUs respond differently and need separate planning logic

---

## 10. Technical Approach

| Decision | Choice | Rationale |
|---|---|---|
| Framework | Vue 3 + TypeScript | Component model maps cleanly to chart wrappers and filter controls |
| UI Library | Vuetify 3 | Pre-built grid and controls; light theme matches business tool aesthetic |
| Charts | Chart.js via vue-chartjs | Flexible enough for multi-series line, annotations, and shaded regions |
| Data | Local JSON (src/data/jeans_sales_data.json) | No API dependency; keeps scope focused on story and UX |
| Build | Vite | Fast dev server; standard for Vue 3 projects |
| Fonts | Google Fonts — Raleway | Reads cleanly at data-dense sizes |
| Theme | Vuetify light theme | Clean and minimal; appropriate for a planning tool |

---

## 11. Data Model

**File:** `src/data/jeans_sales_data.json`
**Shape:** Array of daily records per SKU (8 SKUs × ~180 days = ~1,440 records)

```json
{
  "date": "2024-01-15",
  "sku": "SKU-003",
  "product_name": "High-Rise Skinny",
  "price": 65,
  "online_units_sold": 34,
  "instore_units_sold": 18,
  "promo_code_sent": true,
  "instore_sale_active": false,
  "promo_code": "DENIM20",
  "discount_pct": 20
}
```

**SKUs:**

| SKU ID | Product | Price |
|--------|---------|-------|
| SKU-001 | Classic Slim Straight | $40 |
| SKU-002 | Relaxed Fit Everyday | $52 |
| SKU-003 | High-Rise Skinny | $65 |
| SKU-004 | Athletic Taper | $75 |
| SKU-005 | Wide Leg Trouser | $88 |
| SKU-006 | Distressed Bootcut | $98 |
| SKU-007 | Premium Raw Selvedge | $125 |
| SKU-008 | Designer Slim Taper | $150 |

**Data behavior:**
- Baseline daily sales vary by SKU and price tier (higher-priced SKUs sell fewer units at baseline)
- Promo code send days show a same-day spike in `online_units_sold` with a 1–2 day tail
- In-store sale periods show gradual lift across `instore_units_sold` over 3–5 days
- Mid-tier SKUs ($65–$98) show the largest percentage lift; premium SKUs show smaller responses
- Promo events are staggered across the 6-month window so individual events are legible

---

## 12. Layout & UX Specification

```
┌─────────────────────────────────────────────────────────┐
│  App Bar: Story Title + Context                         │
├─────────────────────────────────────────────────────────┤
│  Narrative intro — 2–3 sentences setting up the question│
├─────────────────────────────────────────────────────────┤
│  [View Toggle: All SKUs | Compare SKUs]                 │
│  [Channel Toggle: Online | In-Store | Combined]         │
│  [Price Range Slider — visible in All SKUs view only]   │
├─────────────────────────────────────────────────────────┤
│  All SKUs View:                                         │
│  Multi-series line chart — all 8 SKUs, promo bands      │
│  KPI summary cards below the chart (one per SKU)        │
├─────────────────────────────────────────────────────────┤
│  Compare View:                                          │
│  [SKU Dropdown 1]    [SKU Dropdown 2]                   │
│  Side-by-side charts, shared x-axis                     │
│  Promo periods as shaded regions                        │
│  Lift callout annotations on spike days                 │
└─────────────────────────────────────────────────────────┘
```

**Interaction rules:**
- Default state: All SKUs view, combined channel, full 6-month window
- Channel toggle updates all active charts simultaneously
- Price range slider filters which SKUs are visible in All SKUs view
- Compare mode: dropdowns default to SKU-003 and SKU-007 (mid-tier vs. premium contrast)
- Lift callouts appear on promo days — brief annotation, not a tooltip requiring hover

---

## 13. Design Direction

The visual tone should feel like a well-crafted internal planning tool — not a marketing deck, not a generic BI dashboard. Reference points: a well-designed Looker report, a Substack data piece, a McKinsey chart that tells a story without a paragraph of explanation.

- Typography carries the narrative — section headers and callout text are as important as the charts
- Charts are legible at a glance — labeled axes, minimal gridlines, no chartjunk
- Promo periods are immediately recognizable (shaded bands, not just legend entries)
- Color is used with restraint: one color for online, one for in-store, muted palette for non-highlighted SKUs
- Lift callouts should feel like editorial annotation, not tooltips
