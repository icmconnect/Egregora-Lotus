/**
 * Quantum Inactivity & Coherence Decay Calculations
 * Calculates frequency loss when a student remains inactive without daily check-ins.
 */

export interface InactivityMetrics {
  daysInactive: number;
  decayPercent: number; // e.g. 2%, 5%, 8% lost
  hasInactivityAlert: boolean;
  baseCoherence: number;
  effectiveCoherence: number;
}

export function calculateInactivityMetrics(
  lastActivityDate?: string | null,
  baseCoherence: number = 0
): InactivityMetrics {
  if (!lastActivityDate) {
    return {
      daysInactive: 0,
      decayPercent: 0,
      hasInactivityAlert: false,
      baseCoherence,
      effectiveCoherence: baseCoherence,
    };
  }

  const lastDate = new Date(lastActivityDate);
  const now = new Date();
  const diffTime = Math.max(0, now.getTime() - lastDate.getTime());
  const daysInactive = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  // Logic: Gradual decay when inactive >= 2 days (24h+)
  // 1-3% per inactive day after day 1
  let decayPercent = 0;
  if (daysInactive >= 2) {
    decayPercent = Math.min(50, (daysInactive - 1) * 3); // 3% per inactive day, max 50%
  }

  const effectiveCoherence = Math.max(10, Math.round(baseCoherence - decayPercent));

  return {
    daysInactive,
    decayPercent,
    hasInactivityAlert: daysInactive >= 2,
    baseCoherence,
    effectiveCoherence,
  };
}

/**
 * Calculates Persona B Alignment Progress % (0 to 100%)
 * Combines check-in consistency, average coherence, and inactivity penalty.
 */
export function calculatePersonaBAlignment(
  checkInsCount: number,
  baseCoherence: number,
  daysInactive: number = 0
): number {
  if (checkInsCount === 0) return 0;

  // Base progress driven by check-in volume (max 50 pts) and coherence quality (max 50 pts)
  const volumePoints = Math.min(50, checkInsCount * 2.5);
  const coherencePoints = (baseCoherence / 100) * 50;

  const grossAlignment = volumePoints + coherencePoints;

  // Inactivity decay penalty
  let decayPenalty = 0;
  if (daysInactive >= 2) {
    decayPenalty = Math.min(40, (daysInactive - 1) * 3);
  }

  const netAlignment = Math.max(5, Math.min(100, Math.round(grossAlignment - decayPenalty)));
  return netAlignment;
}
