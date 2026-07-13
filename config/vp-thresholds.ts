/**
 * VP Warning Threshold Configuration
 *
 * Adjust these values to change when warnings appear.
 * All values are percentages (0-100).
 */

export const VP_THRESHOLDS = {
  /** VP below this level shows green (safe to vote) */
  SAFE_MAX: 85,

  /** VP between SAFE_MAX and WARNING_MAX shows yellow (approaching full) */
  WARNING_MAX: 97,

  /** VP at or above WARNING_MAX shows red (danger zone - wastes curation rewards) */
  // Anything above WARNING_MAX is in the danger zone
} as const;

export type VPStatus = 'safe' | 'warning' | 'danger';

/**
 * Determines the VP status based on current percentage
 */
export function getVPStatus(vpPercent: number): VPStatus {
  if (vpPercent >= VP_THRESHOLDS.WARNING_MAX) {
    return 'danger';
  }
  if (vpPercent >= VP_THRESHOLDS.SAFE_MAX) {
    return 'warning';
  }
  return 'safe';
}

/**
 * Returns Tailwind color classes for the given VP status
 * Uses Mantequilla-Soft brand colors with more distinction
 */
export function getVPColorClasses(status: VPStatus): {
  text: string;
  bg: string;
  border: string;
} {
  switch (status) {
    case 'danger':
      return {
        text: 'text-hive-red dark:text-red-400',
        bg: 'bg-transparent',
        border: 'border-hive-red/50 shadow-[0_0_12px_rgba(225,29,72,0.2)]',
      };
    case 'warning':
      return {
        text: 'text-mantequilla-gold dark:text-mantequilla-gold-light',
        bg: 'bg-transparent',
        border: 'border-mantequilla-gold/50 shadow-[0_0_12px_rgba(245,158,11,0.2)]',
      };
    case 'safe':
      return {
        text: 'text-green-600 dark:text-green-400',
        bg: 'bg-transparent',
        border: 'border-green-500/40 shadow-[0_0_12px_rgba(34,197,94,0.15)]',
      };
  }
}

/**
 * Returns a warning message for the given VP status
 *
 * Note: Warning removed - after recent hard forks, voting at 100% VP
 * does not provide additional curation rewards compared to lower VP levels.
 */
export function getVPWarningMessage(status: VPStatus): string | null {
  return null;
}
