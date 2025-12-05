import { Category, BillingCycle } from './types';
import { Film, Zap, Laptop, Activity, Utensils, Box } from 'lucide-react';

export const CATEGORY_COLORS: Record<Category, string> = {
  [Category.Entertainment]: '#8b5cf6', // Violet
  [Category.Utilities]: '#f59e0b', // Amber
  [Category.Software]: '#3b82f6', // Blue
  [Category.Fitness]: '#ec4899', // Pink
  [Category.Food]: '#10b981', // Emerald
  [Category.Other]: '#9ca3af', // Gray
};

export const CATEGORY_ICONS: Record<Category, any> = {
  [Category.Entertainment]: Film,
  [Category.Utilities]: Zap,
  [Category.Software]: Laptop,
  [Category.Fitness]: Activity,
  [Category.Food]: Utensils,
  [Category.Other]: Box,
};

export const BILLING_CYCLES = Object.values(BillingCycle);
export const CATEGORIES = Object.values(Category);

export const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'US Dollar ($)' },
  { code: 'EUR', symbol: '€', label: 'Euro (€)' },
  { code: 'GBP', symbol: '£', label: 'British Pound (£)' },
  { code: 'JPY', symbol: '¥', label: 'Japanese Yen (¥)' },
  { code: 'INR', symbol: '₹', label: 'Indian Rupee (₹)' },
  { code: 'CAD', symbol: 'C$', label: 'Canadian Dollar (C$)' },
  { code: 'AUD', symbol: 'A$', label: 'Australian Dollar (A$)' },
];