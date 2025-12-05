import React from 'react';
import { Subscription, AppSettings } from '../types';
import { CATEGORY_ICONS, CATEGORY_COLORS } from '../constants';
import { Trash2, Edit2, Calendar, Clock, Download } from 'lucide-react';

interface SubscriptionListProps {
  subscriptions: Subscription[];
  onDelete: (id: string) => void;
  onEdit: (subscription: Subscription) => void;
  settings: AppSettings;
}

const SubscriptionList: React.FC<SubscriptionListProps> = ({ subscriptions, onDelete, onEdit, settings }) => {
  const { currencySymbol } = settings;

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getDaysUntil = (dateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(dateStr);
    target.setHours(0, 0, 0, 0);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { text: 'Overdue', color: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30' };
    if (diffDays === 0) return { text: 'Today', color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30' };
    if (diffDays === 1) return { text: 'Tomorrow', color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30' };
    return { text: `In ${diffDays} days`, color: 'text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700' };
  };

  const handleExportCSV = () => {
    if (subscriptions.length === 0) return;

    const headers = ['Name', 'Amount', 'Currency', 'Billing Cycle', 'Next Due Date', 'Category'];
    const csvRows = [headers.join(',')];

    for (const sub of subscriptions) {
      const row = [
        `"${sub.name.replace(/"/g, '""')}"`, // Escape quotes
        sub.amount.toFixed(2),
        settings.currency,
        sub.cycle,
        sub.nextDueDate.split('T')[0],
        sub.category
      ];
      csvRows.push(row.join(','));
    }

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subtrack-export-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (subscriptions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 text-center animate-fade-in">
        <div className="w-16 h-16 bg-gray-50 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
          <Calendar className="w-8 h-8 text-gray-300 dark:text-gray-500" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">No subscriptions found</h3>
        <p className="text-gray-500 dark:text-gray-400 mt-1 max-w-sm">
          Add your first subscription to start tracking your recurring expenses.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-end">
        <button
          onClick={handleExportCSV}
          className="flex items-center px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-600 dark:text-gray-300 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-blue-600 dark:hover:text-blue-400 transition-colors shadow-sm"
        >
          <Download className="w-4 h-4 mr-2" />
          Export to CSV
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subscriptions.map((sub) => {
          const Icon = CATEGORY_ICONS[sub.category];
          const color = CATEGORY_COLORS[sub.category];
          const daysStatus = getDaysUntil(sub.nextDueDate);

          return (
            <div 
              key={sub.id} 
              className="group bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex flex-col justify-between hover:shadow-md transition-all duration-300 relative overflow-hidden"
            >
              {/* Top accent border */}
              <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: color }}></div>

              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300 group-hover:bg-gray-100 dark:group-hover:bg-gray-600 transition-colors">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white text-lg leading-tight">{sub.name}</h3>
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{sub.category}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-gray-900 dark:text-white">{currencySymbol}{sub.amount.toFixed(2)}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">/{sub.cycle}</p>
                </div>
              </div>

              <div className="mt-2 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center text-gray-500 dark:text-gray-400">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>Next Due</span>
                  </div>
                  <span className="font-medium text-gray-900 dark:text-white">{formatDate(sub.nextDueDate)}</span>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center text-gray-500 dark:text-gray-400">
                    <Clock className="w-4 h-4 mr-2" />
                    <span>Status</span>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${daysStatus.color}`}>
                    {daysStatus.text}
                  </span>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-gray-100 dark:border-gray-700 flex justify-end space-x-3 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-200">
                <button
                  onClick={() => onEdit(sub)}
                  className="flex items-center px-3 py-1.5 text-sm font-medium text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg transition-colors"
                >
                  <Edit2 className="w-4 h-4 mr-1.5" />
                  Edit
                </button>
                <button
                  onClick={() => onDelete(sub.id)}
                  className="flex items-center px-3 py-1.5 text-sm font-medium text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-600 dark:hover:text-red-400 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4 mr-1.5" />
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SubscriptionList;