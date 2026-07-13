/**
 * Voting Power (VP / Voting Mana) Calculator
 *
 * Implements the VP regeneration formula as documented in the Hive Master Skill.
 * Reference: .claude/skills/hive-master/content.md lines 184-208
 *
 * VP regenerates at 20% per day, reaching full capacity in 5 days (432,000 seconds).
 */

import type { HiveAccount } from '@/lib/hive-api';

/** VP fully regenerates over 5 days */
const VP_REGEN_SECONDS = 5 * 24 * 60 * 60; // 432,000 seconds

/**
 * Calculates the maximum mana for an account based on vesting shares
 *
 * @param account - Hive account object
 * @returns Maximum mana value in micro-VESTS (VESTS * 1,000,000)
 */
function calculateMaxMana(account: HiveAccount): number {
  const vesting = parseFloat(account.vesting_shares);
  const received = parseFloat(account.received_vesting_shares);
  const delegated = parseFloat(account.delegated_vesting_shares);

  // Calculate max mana in VESTS, then convert to micro-VESTS
  const maxManaVESTS = vesting + received - delegated;
  return Math.max(0, maxManaVESTS * 1e6);
}

/**
 * Calculates current voting power as a value from 0-10000
 *
 * Uses the voting_power field from the API (the authoritative source) and adds
 * client-side regeneration since last_update_time for smooth animation between polls.
 *
 * Note: The manabar calculation (current_mana / maxMana) has edge cases where it
 * doesn't match the voting_power field. The voting_power field is calculated by
 * Hive nodes and is what all frontends trust, so we use it as the base.
 *
 * @param account - Hive account object
 * @param currentTimeSeconds - Current Unix timestamp in seconds (optional, defaults to now)
 * @returns Voting power as integer 0-10000 (10000 = 100%)
 */
export function calculateCurrentVotingPower(
  account: HiveAccount,
  currentTimeSeconds?: number
): number {
  const now = currentTimeSeconds ?? Math.floor(Date.now() / 1000);

  // Get the voting_power from API (this is the authoritative value from Hive nodes)
  const baseVP = account.voting_power ?? 0;

  // Calculate regeneration since last_update_time for smooth client-side ticking
  if (account.voting_manabar?.last_update_time) {
    const lastUpdate = parseInt(String(account.voting_manabar.last_update_time));
    const elapsed = now - lastUpdate;

    // VP regenerates at 20% per day = 2000 points per day on the 0-10000 scale
    // Formula: regenerated = (elapsed / REGEN_SECONDS) * 10000
    const regenerated = (elapsed / VP_REGEN_SECONDS) * 10000;

    // Total VP is base + regenerated, capped at 10000
    return Math.min(10000, Math.floor(baseVP + regenerated));
  }

  // No manabar data, return base VP
  return baseVP;
}

/**
 * Calculates current voting power as a percentage (0-100)
 *
 * @param account - Hive account object
 * @param currentTimeSeconds - Current Unix timestamp in seconds (optional)
 * @returns Voting power as percentage with 2 decimal places
 */
export function calculateVPPercentage(
  account: HiveAccount,
  currentTimeSeconds?: number
): number {
  const vpRaw = calculateCurrentVotingPower(account, currentTimeSeconds);
  return Number((vpRaw / 100).toFixed(2));
}

/**
 * Estimates time until VP reaches 100%
 *
 * @param account - Hive account object
 * @returns Seconds until full VP, or 0 if already at 100%
 */
export function calculateTimeUntilFullVP(account: HiveAccount): number {
  const currentVP = calculateCurrentVotingPower(account);

  if (currentVP >= 10000) {
    return 0;
  }

  // Calculate remaining VP to reach 100%
  const remainingVP = 10000 - currentVP;

  // Time to regenerate = (remainingVP / 10000) * REGEN_SECONDS
  // VP regenerates from 0 to 10000 in REGEN_SECONDS (5 days)
  return Math.ceil((remainingVP / 10000) * VP_REGEN_SECONDS);
}

/**
 * Formats seconds into a human-readable time string
 *
 * @param seconds - Number of seconds
 * @returns Formatted string like "Full in 4h 23m" or "Full in 2d 5h"
 */
export function formatTimeUntilFull(seconds: number): string {
  if (seconds <= 0) {
    return 'Fully charged';
  }

  const days = Math.floor(seconds / (24 * 60 * 60));
  const hours = Math.floor((seconds % (24 * 60 * 60)) / (60 * 60));
  const minutes = Math.floor((seconds % (60 * 60)) / 60);

  const parts: string[] = [];

  if (days > 0) {
    parts.push(`${days}d`);
  }
  if (hours > 0 || days > 0) {
    parts.push(`${hours}h`);
  }
  if (parts.length < 2 && minutes > 0) {
    parts.push(`${minutes}m`);
  }

  const timeStr = parts.slice(0, 2).join(' ') || 'less than 1m';
  return `Full in ${timeStr}`;
}

/**
 * Account VP data for UI display
 */
export interface AccountVPData {
  username: string;
  vpPercentage: number;
  vpRaw: number; // 0-10000 scale
  lastVoteTime: string | null;
  timeUntilFull: number; // seconds
  timeUntilFullFormatted: string;
}

/**
 * Calculates all VP-related data for display
 *
 * @param account - Hive account object
 * @returns Complete VP data for UI rendering
 */
export function calculateAccountVPData(account: HiveAccount): AccountVPData {
  const vpRaw = calculateCurrentVotingPower(account);
  const vpPercentage = Number((vpRaw / 100).toFixed(2));
  const timeUntilFull = calculateTimeUntilFullVP(account);

  return {
    username: account.name,
    vpPercentage,
    vpRaw,
    lastVoteTime: account.last_vote_time ?? null,
    timeUntilFull,
    timeUntilFullFormatted: formatTimeUntilFull(timeUntilFull),
  };
}
