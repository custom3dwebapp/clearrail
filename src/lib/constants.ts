// ============================================================================
// CLEARRAIL CONSTANTS
// ============================================================================
// Single source of truth for multipliers, geometry, and snap values.
// Main pricing (glass, spigot, fastener) is DB-backed via `fetchPricing` in
// `lib/pricing-server.ts` — no fallbacks.
// ============================================================================

// ----------------------------------------------------------------------------
// CONNECTOR PRICING
// ----------------------------------------------------------------------------
// NOT yet DB-driven (pending migration to connector-type-pricing table).
// NOTE: There was a prior discrepancy on black `180` — ConfigSections had
// $36.00 while Quote billed $41.40. Using $41.40 (the billing value) as the
// single source of truth. Confirm with user before changing.

export const CONNECTOR_PRICES = {
  satin: {
    "180": 32.35,
    "90": 39.75,
    swivel: 42.1,
    gpw: 38.7,
  },
  black: {
    "180": 41.4,
    "90": 42.35,
    swivel: 44.3,
    gpw: 41.4,
  },
} as const;

export const CONNECTOR_LABELS: Record<string, string> = {
  "180": "180°",
  "90": "90°",
  swivel: "SWIVEL",
  gpw: "G/P/W",
};

export const CONNECTOR_IDS = ["180", "90", "swivel", "gpw"] as const;
export type ConnectorId = (typeof CONNECTOR_IDS)[number];
export type ConnectorFinish = "satin" | "black";

/** Flat lookup used by Quote totals (e.g. `satin180`, `black90`). */
export const CONNECTOR_PRICE_FLAT: Record<string, number> = {
  satin180: CONNECTOR_PRICES.satin["180"],
  satin90: CONNECTOR_PRICES.satin["90"],
  satinswivel: CONNECTOR_PRICES.satin.swivel,
  satingpw: CONNECTOR_PRICES.satin.gpw,
  black180: CONNECTOR_PRICES.black["180"],
  black90: CONNECTOR_PRICES.black["90"],
  blackswivel: CONNECTOR_PRICES.black.swivel,
  blackgpw: CONNECTOR_PRICES.black.gpw,
};

// ----------------------------------------------------------------------------
// TAX
// ----------------------------------------------------------------------------

/** Ontario HST, 13%. */
export const TAX_RATE = 0.13;

// ----------------------------------------------------------------------------
// GEOMETRY
// ----------------------------------------------------------------------------

export const GEOMETRY = {
  /** Default panel height in feet (42"). */
  panelHeightFt: 42 / 12,

  /** Panel height options in inches. */
  panelHeights: { tall: 42, short: 36 } as const,

  /** Spigot length in feet. */
  spigotLengthFt: 1,

  /** Glass panel distance from deck edge. */
  glassDistance: {
    standard: -2.25, // Wood deck
    centerLine: 0,
  },
} as const;

// ----------------------------------------------------------------------------
// SNAPPING
// ----------------------------------------------------------------------------

export const SNAP = {
  distanceIn: 1 / 8, // 1/8 inch
  angleRadian: Math.PI / 8, // 22.5° in radians
  angleDegree: 22.5,
} as const;

// ----------------------------------------------------------------------------
// SPIGOT DISTANCE LOOKUP TABLES (inches)
// ----------------------------------------------------------------------------

export const SPIGOT_DISTANCES = {
  outside: {
    0: 22,
    22.5: 26,
    45: 26,
    67.5: 26,
    90: 26,
    112.5: 24.75,
    135: 23.5,
    157.5: 22.25,
    180: 22,
  },
  inside: {
    0: 22,
    22.5: 17.25,
    45: 17.25,
    67.5: 17.25,
    90: 17.25,
    112.5: 18.75,
    135: 19.25,
    157.5: 20.125,
    180: 22,
  },
  none: { 0: 22 },
} as const;

const SPIGOT_DISTANCES_ON_EDGE_VALUES = {
  0: 10.5 * 2,
  22.5: 10.75 * 2,
  45: 10.625 * 2,
  67.5: 10.625 * 2,
  90: 11 * 2,
  112.5: 10.625 * 2,
  135: 10.625 * 2,
  157.5: 10.75 * 2,
  180: 10.5 * 2,
} as const;

export const SPIGOT_DISTANCES_ON_EDGE = {
  outside: SPIGOT_DISTANCES_ON_EDGE_VALUES,
  inside: SPIGOT_DISTANCES_ON_EDGE_VALUES,
  none: SPIGOT_DISTANCES_ON_EDGE_VALUES,
} as const;

