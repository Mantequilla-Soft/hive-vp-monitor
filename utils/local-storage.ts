/**
 * LocalStorage Service
 *
 * Manages persistence of tracked Hive accounts in browser localStorage.
 * Handles serialization, validation, and safe access.
 */

const STORAGE_KEY = 'hive-vp-monitor-accounts';

/**
 * Retrieves the list of tracked accounts from localStorage
 *
 * @returns Array of Hive usernames
 */
export function getTrackedAccounts(): string[] {
  if (typeof window === 'undefined') {
    return []; // SSR safety
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return [];
    }

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) {
      console.warn('Invalid tracked accounts data in localStorage');
      return [];
    }

    // Filter to only valid strings
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch (error) {
    console.error('Error reading tracked accounts from localStorage:', error);
    return [];
  }
}

/**
 * Saves the list of tracked accounts to localStorage
 *
 * @param accounts - Array of Hive usernames
 */
export function saveTrackedAccounts(accounts: string[]): void {
  if (typeof window === 'undefined') {
    return; // SSR safety
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
  } catch (error) {
    console.error('Error saving tracked accounts to localStorage:', error);
  }
}

/**
 * Adds an account to the tracked list
 *
 * @param username - Hive username to add
 * @returns true if added, false if already exists
 */
export function addTrackedAccount(username: string): boolean {
  const accounts = getTrackedAccounts();

  // Check if already exists (case-insensitive)
  if (accounts.some((acc) => acc.toLowerCase() === username.toLowerCase())) {
    return false;
  }

  accounts.push(username);
  saveTrackedAccounts(accounts);
  return true;
}

/**
 * Removes an account from the tracked list
 *
 * @param username - Hive username to remove
 * @returns true if removed, false if not found
 */
export function removeTrackedAccount(username: string): boolean {
  const accounts = getTrackedAccounts();
  const filtered = accounts.filter(
    (acc) => acc.toLowerCase() !== username.toLowerCase()
  );

  if (filtered.length === accounts.length) {
    return false; // Account not found
  }

  saveTrackedAccounts(filtered);
  return true;
}

/**
 * Clears all tracked accounts
 */
export function clearTrackedAccounts(): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing tracked accounts:', error);
  }
}
