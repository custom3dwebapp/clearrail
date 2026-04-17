// ============================================================================
// CLEARRAIL CONSTANTS
// ============================================================================
// Single source of truth for multipliers, geometry, and snap values.
// Main pricing (glass, spigot, fastener) is DB-backed via `fetchPricing` in
// `lib/pricing-server.ts` — no fallbacks.
// ============================================================================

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

