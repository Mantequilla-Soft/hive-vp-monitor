'use client';

import type { AccountVPData } from '@/utils/vp-calculator';
import {
  getVPStatus,
  getVPColorClasses,
  getVPWarningMessage,
} from '@/config/vp-thresholds';

interface AccountCardProps {
  account: AccountVPData;
  onRemove: (username: string) => void;
}

export default function AccountCard({ account, onRemove }: AccountCardProps) {
  const status = getVPStatus(account.vpPercentage);
  const colors = getVPColorClasses(status);
  const warningMessage = getVPWarningMessage(status);

  return (
    <div
      className={`p-6 rounded-xl glass-card ${colors.border} border-2 transition-all hover:scale-105 hover:shadow-xl`}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            @{account.username}
          </h3>
          {account.lastVoteTime && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Last vote: {new Date(account.lastVoteTime + 'Z').toLocaleString()}
            </p>
          )}
        </div>
        <button
          onClick={() => onRemove(account.username)}
          className="text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
          title="Remove account"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      <div className="mb-3">
        <div className={`text-5xl font-bold ${colors.text} tabular-nums`}>
          {account.vpPercentage.toFixed(2)}%
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          {account.timeUntilFullFormatted}
        </div>
      </div>


      {/* Progress bar without raw number */}
      <div className="mt-3">
        <div className="h-3 bg-gray-300/30 dark:bg-gray-700/70 rounded-full overflow-hidden backdrop-blur-sm">
          <div
            className={`h-full transition-all duration-500`}
            style={{
              width: `${Math.min(account.vpPercentage, 100)}%`,
              background: status === 'danger'
                ? 'linear-gradient(90deg, #e11d48 0%, #f43f5e 100%)'
                : status === 'warning'
                ? 'linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)'
                : 'linear-gradient(90deg, #16a34a 0%, #22c55e 100%)',
              boxShadow: status === 'danger'
                ? '0 0 12px rgba(225, 29, 72, 0.6)'
                : status === 'warning'
                ? '0 0 12px rgba(245, 158, 11, 0.6)'
                : '0 0 12px rgba(34, 197, 94, 0.6)'
            }}
          />
        </div>
      </div>
    </div>
  );
}
