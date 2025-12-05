import { Subscription, AppSettings } from '../types';

const SUBS_KEY = 'subtrack_subscriptions_v1';
const SETTINGS_KEY = 'subtrack_settings_v1';

export const getStoredSubscriptions = (): Subscription[] => {
  try {
    const stored = localStorage.getItem(SUBS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.error("Failed to parse subscriptions from local storage", e);
    return [];
  }
};

export const saveSubscriptions = (subs: Subscription[]) => {
  try {
    localStorage.setItem(SUBS_KEY, JSON.stringify(subs));
  } catch (e) {
    console.error("Failed to save subscriptions to local storage", e);
  }
};

const DEFAULT_SETTINGS: AppSettings = {
  currency: 'USD',
  currencySymbol: '$',
  reminderDays: 3,
  isDarkMode: false,
};

export const getStoredSettings = (): AppSettings => {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    return stored ? { ...DEFAULT_SETTINGS, ...JSON.parse(stored) } : DEFAULT_SETTINGS;
  } catch (e) {
    console.error("Failed to parse settings", e);
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = (settings: AppSettings) => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error("Failed to save settings", e);
  }
};