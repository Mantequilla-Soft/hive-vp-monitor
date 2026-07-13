'use client';

import { useState } from 'react';
import { hiveAPI } from '@/lib/hive-api';

interface AddAccountFormProps {
  onAccountAdded: (username: string) => void;
  existingAccounts: string[];
}

export default function AddAccountForm({
  onAccountAdded,
  existingAccounts,
}: AddAccountFormProps) {
  const [username, setUsername] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedUsername = username.trim().toLowerCase();

    if (!trimmedUsername) {
      setError('Please enter a username');
      return;
    }

    // Check if already tracking
    if (
      existingAccounts.some((acc) => acc.toLowerCase() === trimmedUsername)
    ) {
      setError('Account already being tracked');
      return;
    }

    // Validate account exists on blockchain
    setIsValidating(true);
    try {
      const exists = await hiveAPI.accountExists(trimmedUsername);

      if (!exists) {
        setError('Account not found on Hive blockchain');
        return;
      }

      // Success - add the account
      onAccountAdded(trimmedUsername);
      setUsername('');
    } catch (err) {
      setError(
        `Failed to validate account: ${err instanceof Error ? err.message : 'Unknown error'}`
      );
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1">
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter Hive username (e.g., blocktrades)"
            disabled={isValidating}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                     bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                     focus:ring-2 focus:ring-blue-500 focus:border-transparent
                     disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>
        <button
          type="submit"
          disabled={isValidating || !username.trim()}
          className="px-6 py-2 bg-butter-gradient hover:opacity-90 text-white rounded-lg
                   font-medium transition-all shadow-md
                   disabled:opacity-50 disabled:cursor-not-allowed
                   focus:ring-2 focus:ring-mantequilla-gold focus:ring-offset-2"
        >
          {isValidating ? 'Validating...' : 'Add Account'}
        </button>
      </div>

      {error && (
        <div className="mt-2 px-4 py-2 bg-red-50 dark:bg-red-950 border border-red-300 dark:border-red-700 rounded-lg">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}
    </form>
  );
}
