'use client';

import type { AccountVPData } from '@/utils/vp-calculator';
import {
  getVPStatus,
  getVPColorClasses,
  getVPWarningMessage,
} from '@/config/vp-thresholds';

interface AccountTableProps {
  accounts: AccountVPData[];
  onRemove: (username: string) => void;
}

export default function AccountTable({
  accounts,
  onRemove,
}: AccountTableProps) {
  if (accounts.length === 0) {
    return null;
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b-2 border-gray-300 dark:border-gray-600">
            <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
              Account
            </th>
            <th className="text-right px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
              Voting Power
            </th>
            <th className="text-center px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
              Status
            </th>
            <th className="text-right px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
              Time to Full
            </th>
            <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
              Last Vote
            </th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody>
          {accounts.map((account) => {
            const status = getVPStatus(account.vpPercentage);
            const colors = getVPColorClasses(status);
            const warningMessage = getVPWarningMessage(status);

            return (
              <tr
                key={account.username}
                className={`border-b border-gray-200 dark:border-gray-700/50 transition-colors hover:bg-mantequilla-gold/5`}
              >
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-900 dark:text-gray-100">
                    @{account.username}
                  </div>
                  {warningMessage && (
                    <div className="text-xs text-red-600 dark:text-red-400 mt-1">
                      {warningMessage}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className={`text-2xl font-bold ${colors.text} tabular-nums`}>
                    {account.vpPercentage.toFixed(2)}%
                  </div>
                </td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${colors.text} ${colors.border} border backdrop-blur-sm`}
                    style={{
                      background: status === 'danger'
                        ? 'rgba(225, 29, 72, 0.1)'
                        : status === 'warning'
                        ? 'rgba(245, 158, 11, 0.1)'
                        : 'rgba(245, 158, 11, 0.05)'
                    }}
                  >
                    {status === 'danger'
                      ? 'High'
                      : status === 'warning'
                        ? 'Medium'
                        : 'Low'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right text-sm text-gray-600 dark:text-gray-400">
                  {account.timeUntilFullFormatted}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                  {account.lastVoteTime
                    ? new Date(account.lastVoteTime + 'Z').toLocaleString()
                    : 'N/A'}
                </td>
                <td className="px-4 py-3 text-right">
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
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
