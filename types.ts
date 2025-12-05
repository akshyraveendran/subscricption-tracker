
export enum BillingCycle {
  Weekly = 'Weekly',
  Monthly = 'Monthly',
  Quarterly = 'Quarterly',
  Yearly = 'Yearly',
}

export enum Category {
  Entertainment = 'Entertainment',
  Utilities = 'Utilities',
  Software = 'Software',
  Fitness = 'Fitness',
  Food = 'Food',
  Other = 'Other',
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  currency: string;
  cycle: BillingCycle;
  nextDueDate: string; // ISO Date string
  category: Category;
  description?: string;
  createdAt: string;
}

export interface AppSettings {
  currency: string;
  currencySymbol: string;
  reminderDays: number;
  isDarkMode: boolean;
}

export type ViewState = 'landing' | 'dashboard' | 'list' | 'add' | 'settings';
