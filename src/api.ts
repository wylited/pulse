import { fetch } from '@tauri-apps/plugin-http';
import { Account, Transaction, VerifyResult } from './types';

export class ApiClient {
  constructor(private baseUrl: string) {}

  private async fetch<T>(path: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseUrl.replace(/\/$/, '')}${path}`;
    // Use Tauri's fetch which bypasses CORS
    const res = await fetch(url, options);
    if (!res.ok) {
      throw new Error(`API Error: ${res.statusText}`);
    }
    return res.json();
  }

  async getAccounts(): Promise<Account[]> {
    return this.fetch<Account[]>('/accounts');
  }

  async getTransactions(): Promise<Transaction[]> {
    return this.fetch<Transaction[]>('/transactions');
  }

  async createTransaction(transaction: Transaction): Promise<void> {
    await this.fetch('/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(transaction),
    });
  }

  async deleteTransaction(id: string): Promise<void> {
    await this.fetch(`/transactions/${id}`, {
      method: 'DELETE',
    });
  }

  async verify(): Promise<VerifyResult> {
    return this.fetch<VerifyResult>('/verify');
  }
}
