/**
 * Hive API Client
 *
 * Handles communication with Hive RPC nodes with automatic failover.
 * Fetches account data including voting power and last vote time.
 */

// Public Hive RPC nodes (from hive-master-skill api-reference.md)
const HIVE_NODES = [
  'https://api.hive.blog',
  'https://api.deathwing.me',
  'https://api.openhive.network',
] as const;

export interface HiveAccount {
  name: string;
  voting_power?: number; // Legacy field (0-10000 scale)
  last_vote_time?: string;
  voting_manabar?: {
    current_mana: string;
    last_update_time: number;
  };
  vesting_shares: string;
  received_vesting_shares: string;
  delegated_vesting_shares: string;
}

interface RPCRequest {
  jsonrpc: '2.0';
  method: string;
  params: unknown[];
  id: number;
}

interface RPCResponse<T> {
  jsonrpc: '2.0';
  result: T;
  id: number;
  error?: {
    code: number;
    message: string;
  };
}

/**
 * Hive API Client with automatic node failover
 */
export class HiveAPIClient {
  private currentNodeIndex = 0;
  private requestId = 1;

  /**
   * Makes an RPC call to the Hive blockchain
   */
  private async call<T>(
    method: string,
    params: unknown[],
    retryCount = 0
  ): Promise<T> {
    const node = HIVE_NODES[this.currentNodeIndex];
    const requestBody: RPCRequest = {
      jsonrpc: '2.0',
      method,
      params,
      id: this.requestId++,
    };

    try {
      const response = await fetch(node, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
        signal: AbortSignal.timeout(10000), // 10s timeout
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data: RPCResponse<T> = await response.json();

      if (data.error) {
        throw new Error(`RPC Error: ${data.error.message}`);
      }

      return data.result;
    } catch (error) {
      // Try next node if available
      if (retryCount < HIVE_NODES.length - 1) {
        this.currentNodeIndex = (this.currentNodeIndex + 1) % HIVE_NODES.length;
        console.warn(
          `Failed to connect to ${node}, trying ${HIVE_NODES[this.currentNodeIndex]}...`,
          error
        );
        return this.call<T>(method, params, retryCount + 1);
      }

      // All nodes failed
      throw new Error(
        `Failed to connect to all Hive nodes. Last error: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Fetches account data for the given usernames
   *
   * @param usernames - Array of Hive usernames to fetch
   * @returns Array of account objects
   */
  async getAccounts(usernames: string[]): Promise<HiveAccount[]> {
    return this.call<HiveAccount[]>('condenser_api.get_accounts', [usernames]);
  }

  /**
   * Validates that an account exists on the Hive blockchain
   *
   * @param username - Hive username to validate
   * @returns true if account exists, false otherwise
   */
  async accountExists(username: string): Promise<boolean> {
    try {
      const accounts = await this.getAccounts([username]);
      return accounts.length > 0 && accounts[0]?.name === username;
    } catch {
      return false;
    }
  }

  /**
   * Gets the current active node URL (for debugging)
   */
  getCurrentNode(): string {
    return HIVE_NODES[this.currentNodeIndex];
  }
}

// Export a singleton instance
export const hiveAPI = new HiveAPIClient();
