export interface Account {
  name: string;
  open_date: string;
  close_date: string | null;
  currencies: string[];
}

export interface Posting {
  account: string;
  amount: string;
  currency: string;
  cost: string | null;
  price: string | null;
}

export interface Transaction {
  id: string | null;
  date: string;
  flag: string;
  narration: string | null;
  payee: string | null;
  tags: string[];
  postings: Posting[];
}

export interface VerifyResult {
  errors: string[];
  warnings: string[];
}
