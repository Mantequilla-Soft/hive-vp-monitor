'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import AddAccountForm from '@/components/AddAccountForm';
import AccountCard from '@/components/AccountCard';
import AccountTable from '@/components/AccountTable';
import { hiveAPI } from '@/lib/hive-api';
import type { HiveAccount } from '@/lib/hive-api';
import {
  getTrackedAccounts,
  addTrackedAccount,
  removeTrackedAccount,
} from '@/utils/local-storage';
import {
  calculateAccountVPData,
  type AccountVPData,
} from '@/utils/vp-calculator';

type ViewMode = 'cards' | 'table';
type RefreshInterval = 15 | 30 | 60 | 300; // seconds

export default function Home() {
  const [trackedUsernames, setTrackedUsernames] = useState<string[]>([]);
  const [accountsData, setAccountsData] = useState<Map<string, HiveAccount>>(
    new Map()
  );
  const [displayData, setDisplayData] = useState<AccountVPData[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [refreshInterval, setRefreshInterval] = useState<RefreshInterval>(30);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [nextRefresh, setNextRefresh] = useState<number>(0);
  const [isHydrated, setIsHydrated] = useState(false);

  const apiRefreshTimerRef = useRef<NodeJS.Timeout | null>(null);
  const displayUpdateTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Load tracked accounts from localStorage on mount (client-side only)
  useEffect(() => {
    setIsHydrated(true);
    const stored = getTrackedAccounts();
    setTrackedUsernames(stored);
  }, []);

  // Fetch account data from Hive API
  const fetchAccountsData = useCallback(async () => {
    if (trackedUsernames.length === 0) {
      setAccountsData(new Map());
      setDisplayData([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const accounts = await hiveAPI.getAccounts(trackedUsernames);

      // Update the stored account data
      const newMap = new Map<string, HiveAccount>();
      accounts.forEach((acc) => {
        newMap.set(acc.name, acc);
      });

      setAccountsData(newMap);
      setLastRefresh(new Date());
      setNextRefresh(refreshInterval);
    } catch (err) {
      setError(
        `Failed to fetch account data: ${err instanceof Error ? err.message : 'Unknown error'}`
      );
    } finally {
      setIsLoading(false);
    }
  }, [trackedUsernames, refreshInterval]);

  // Update display data every second (client-side VP recalculation)
  const updateDisplayData = useCallback(() => {
    const currentTime = Math.floor(Date.now() / 1000);
    const newDisplayData: AccountVPData[] = [];

    accountsData.forEach((account) => {
      const vpData = calculateAccountVPData(account);
      newDisplayData.push(vpData);
    });

    // Sort by VP percentage (highest first)
    newDisplayData.sort((a, b) => b.vpPercentage - a.vpPercentage);

    setDisplayData(newDisplayData);
  }, [accountsData]);

  // Set up API refresh timer
  useEffect(() => {
    if (trackedUsernames.length === 0) {
      return;
    }

    // Initial fetch
    fetchAccountsData();

    // Set up interval for API polling
    apiRefreshTimerRef.current = setInterval(() => {
      fetchAccountsData();
    }, refreshInterval * 1000);

    return () => {
      if (apiRefreshTimerRef.current) {
        clearInterval(apiRefreshTimerRef.current);
      }
    };
  }, [trackedUsernames, refreshInterval, fetchAccountsData]);

  // Set up display update timer (every second)
  useEffect(() => {
    if (accountsData.size === 0) {
      return;
    }

    // Initial update
    updateDisplayData();

    // Update every second for smooth VP ticking
    displayUpdateTimerRef.current = setInterval(() => {
      updateDisplayData();
    }, 1000);

    return () => {
      if (displayUpdateTimerRef.current) {
        clearInterval(displayUpdateTimerRef.current);
      }
    };
  }, [accountsData, updateDisplayData]);

  // Countdown to next refresh
  useEffect(() => {
    if (nextRefresh <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setNextRefresh((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [nextRefresh]);

  // Handle adding an account
  const handleAddAccount = (username: string) => {
    if (addTrackedAccount(username)) {
      setTrackedUsernames((prev) => [...prev, username]);
    }
  };

  // Handle removing an account
  const handleRemoveAccount = (username: string) => {
    if (removeTrackedAccount(username)) {
      setTrackedUsernames((prev) =>
        prev.filter((u) => u.toLowerCase() !== username.toLowerCase())
      );
    }
  };

  // Manual refresh
  const handleManualRefresh = () => {
    fetchAccountsData();
  };

  return (
    <main className="min-h-screen bg-background relative py-8 px-4">
      {/* Animated background accents */}
      <div className="fixed top-20 left-10 w-72 h-72 bg-mantequilla-gold/5 rounded-full blur-3xl accent-glow pointer-events-none" />
      <div className="fixed bottom-20 right-10 w-96 h-96 bg-hive-red/5 rounded-full blur-3xl accent-glow pointer-events-none" style={{ animationDelay: '1.5s' }} />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-2 butter-gradient">
            Hive VP Monitor
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Track live Voting Power for Hive blockchain accounts
          </p>
          <p className="text-xs text-mantequilla-gold mt-2">
            by Mantequilla Soft
          </p>
        </div>

        {/* Add Account Form */}
        <div className="flex justify-center mb-8">
          <AddAccountForm
            onAccountAdded={handleAddAccount}
            existingAccounts={trackedUsernames}
          />
        </div>

        {/* Error Display */}
        {error && (
          <div className="max-w-2xl mx-auto mb-6 px-4 py-3 bg-red-50 dark:bg-red-950 border border-red-300 dark:border-red-700 rounded-lg">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        {/* Controls */}
        {trackedUsernames.length > 0 && (
          <div className="max-w-7xl mx-auto mb-6">
            <div className="glass-card rounded-xl shadow-lg p-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                {/* View Mode Toggle */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    View:
                  </span>
                  <div className="flex rounded-lg border border-gray-300 dark:border-gray-600 overflow-hidden">
                    <button
                      onClick={() => setViewMode('cards')}
                      className={`px-4 py-2 text-sm font-medium transition-colors ${
                        viewMode === 'cards'
                          ? 'bg-butter-gradient text-white'
                          : 'bg-white/10 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-mantequilla-gold/10'
                      }`}
                    >
                      Cards
                    </button>
                    <button
                      onClick={() => setViewMode('table')}
                      className={`px-4 py-2 text-sm font-medium transition-colors border-l border-gray-300 dark:border-gray-600 ${
                        viewMode === 'table'
                          ? 'bg-butter-gradient text-white'
                          : 'bg-white/10 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-mantequilla-gold/10'
                      }`}
                    >
                      Table
                    </button>
                  </div>
                </div>

                {/* Refresh Controls */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Refresh:
                    </span>
                    <select
                      value={refreshInterval}
                      onChange={(e) =>
                        setRefreshInterval(Number(e.target.value) as RefreshInterval)
                      }
                      className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg
                               bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100
                               focus:ring-2 focus:ring-blue-500"
                    >
                      <option value={15}>15s</option>
                      <option value={30}>30s</option>
                      <option value={60}>1min</option>
                      <option value={300}>5min</option>
                    </select>
                  </div>

                  <button
                    onClick={handleManualRefresh}
                    disabled={isLoading}
                    className="px-4 py-2 bg-butter-gradient hover:opacity-90 text-white rounded-lg
                             text-sm font-medium transition-all
                             disabled:opacity-50 disabled:cursor-not-allowed
                             flex items-center gap-2 shadow-md"
                  >
                    <svg
                      className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                      />
                    </svg>
                    Refresh Now
                  </button>
                </div>
              </div>

              {/* Status Bar */}
              {lastRefresh && (
                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>
                      Last updated: {lastRefresh.toLocaleTimeString()}
                    </span>
                    <span>Next refresh in: {nextRefresh}s</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Accounts Display */}
        {!isHydrated ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 animate-pulse bg-gray-300 dark:bg-gray-600 rounded-full" />
          </div>
        ) : displayData.length === 0 && trackedUsernames.length === 0 ? (
          <div className="text-center py-16">
            <svg
              className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-600 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
              />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
              No accounts tracked yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Add a Hive account above to start monitoring voting power
            </p>
          </div>
        ) : viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayData.map((account) => (
              <AccountCard
                key={account.username}
                account={account}
                onRemove={handleRemoveAccount}
              />
            ))}
          </div>
        ) : (
          <div className="glass-card rounded-xl shadow-lg overflow-hidden">
            <AccountTable
              accounts={displayData}
              onRemove={handleRemoveAccount}
            />
          </div>
        )}

        {/* Footer */}
        <footer className="mt-16 text-center text-sm text-gray-500 dark:text-gray-400">
          <p suppressHydrationWarning>
            Built for the Hive blockchain •{' '}
            <a
              href="https://hive.io"
              target="_blank"
              rel="noopener noreferrer"
              className="text-mantequilla-gold hover:text-mantequilla-gold-light transition-colors"
              suppressHydrationWarning
            >
              Learn more about Hive
            </a>
          </p>
          <p className="mt-2">
            VP regenerates at 20% per day (full in 5 days)
          </p>
          <p className="mt-4 text-xs" suppressHydrationWarning>
            <a
              href="https://www.mantequilla-soft.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="butter-gradient font-semibold"
              suppressHydrationWarning
            >
              Mantequilla Soft
            </a>
          </p>
        </footer>
      </div>
    </main>
  );
}
