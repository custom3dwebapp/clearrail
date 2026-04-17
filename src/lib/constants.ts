// ============================================================================
// CLEARRAIL CONSTANTS
// ============================================================================
// Single source of truth for prices, multipliers, geometry, and snap values.
// Some PRICING entries are also DB-backed (clearrailpricing table); those are
// flagged below. If the DB lookup fails, these values are used as fallbacks.
// Once fully DB-driven, these will just be defaults.
// ============================================================================

// ----------------------------------------------------------------------------
// PRICING
// ----------------------------------------------------------------------------

export const PRICING = {
  /**
   * Glass panel cost per square inch.
   * Formula: (panelHeightInches * cost * panelWidthInches) / 144
   * DB: clearrailpricing id=2
   */
  glassPanelCostPerSqIn: 21.5,

  /**
   * 36" glass panel multiplier vs 42" base.
   * 36" panels bill at 92% of 42" price.
   */
  glass36InchMultiplier: 0.92,

  /** Spigot cost per piece. DB: clearrailpricing id=1 (satin) */
  spigotSatin: 158.25,

  /** Spigot cost per piece. DB: clearrailpricing id=4 (matt black) */
  spigotMatt: 178.25,

  /** Fastener cost per piece. DB: clearrailpricing id=3 (GRK wood structural) */
  fastenerWood: 1.95,

  /** Fastener cost per piece. DB: clearrailpricing id=5 (Caliburn concrete) */
  fastenerConcrete: 3.95,
} as const;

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

// ----------------------------------------------------------------------------
// DB ROW IDs (clearrailpricing)
// ----------------------------------------------------------------------------
// Referenced by quote components when fetching specific rows.

export const PRICING_ROW_IDS = {
  spigotSatin: 1,
  glassPanel: 2,
  fastenerWood: 3,
  spigotMatt: 4,
  fastenerConcrete: 5,
} as const;
