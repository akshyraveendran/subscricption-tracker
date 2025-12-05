import React, { useMemo } from 'react';
import { Subscription, AppSettings } from '../types';
import { Bell } from 'lucide-react';

interface AlertBannerProps {
  subscriptions: Subscription[];
  settings: AppSettings;
}

const AlertBanner: React.FC<AlertBannerProps> = ({ subscriptions, settings }) => {
  const { reminderDays } = settings;

  const dueSoonSubs = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const thresholdDate = new Date(today);
    thresholdDate.setDate(today.getDate() + reminderDays);

    return subscriptions.filter(sub => {
      const dueDate = new Date(sub.nextDueDate);
      dueDate.setHours(0, 0, 0, 0);
      return dueDate >= today && dueDate <= thresholdDate;
    });
  }, [subscriptions, reminderDays]);

  if (dueSoonSubs.length === 0) return null;

  const message = dueSoonSubs.length === 1
    ? `Your ${dueSoonSubs[0].name} subscription is due soon.`
    : `You have ${dueSoonSubs.length} subscriptions due within ${reminderDays} days.`;

  return (
    <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900/50 rounded-2xl p-4 mb-6 flex items-start sm:items-center justify-between shadow-sm animate-fade-in transition-colors">
      <div className="flex items-center gap-4">
        <div className="p-2 bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400 rounded-lg shrink-0">
          <Bell className="w-5 h-5" />
        </div>
        <div>
          <h4 className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">Payment Reminder</h4>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-0.5">{message}</p>
        </div>
      </div>
      {dueSoonSubs.length > 0 && (
        <div className="hidden sm:flex -space-x-2 shrink-0">
           {dueSoonSubs.slice(0, 3).map(sub => (
             <div key={sub.id} className="w-8 h-8 rounded-full bg-white dark:bg-gray-800 border-2 border-amber-50 dark:border-gray-700 flex items-center justify-center text-xs font-bold text-gray-600 dark:text-gray-300 shadow-sm" title={sub.name}>
               {sub.name.charAt(0)}
             </div>
           ))}
        </div>
      )}
    </div>
  );
};

export default AlertBanner;