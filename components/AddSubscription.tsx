import React, { useState, useEffect } from 'react';
import { BillingCycle, Category, Subscription, AppSettings } from '../types';
import { CATEGORIES, BILLING_CYCLES } from '../constants';
import { PlusCircle, X, Save } from 'lucide-react';

interface AddSubscriptionProps {
  onSave: (sub: Omit<Subscription, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
  initialData?: Subscription | null;
  existingSubscriptions: Subscription[];
  settings: AppSettings;
}

const AddSubscription: React.FC<AddSubscriptionProps> = ({ onSave, onCancel, initialData, existingSubscriptions, settings }) => {
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    cycle: BillingCycle.Monthly,
    nextDueDate: new Date().toISOString().split('T')[0],
    category: Category.Entertainment,
  });

  const [error, setError] = useState<string | null>(null);

  // Initialize form if editing
  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        amount: initialData.amount.toString(),
        cycle: initialData.cycle,
        nextDueDate: initialData.nextDueDate,
        category: initialData.category,
      });
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const nameTrimmed = formData.name.trim();

    if (!nameTrimmed) {
      setError("Please enter a subscription name.");
      return;
    }

    // Check for duplicates
    const isDuplicate = existingSubscriptions.some(sub => {
      // If we are editing, we ignore the current subscription ID
      if (initialData && sub.id === initialData.id) {
        return false;
      }
      return sub.name.toLowerCase() === nameTrimmed.toLowerCase();
    });

    if (isDuplicate) {
      setError("This subscription already exists.");
      return;
    }

    const amountVal = parseFloat(formData.amount);
    if (isNaN(amountVal) || amountVal <= 0) {
      setError("Please enter a valid amount greater than 0.");
      return;
    }

    onSave({
      name: nameTrimmed,
      amount: amountVal,
      currency: settings.currency, // Use global currency
      cycle: formData.cycle,
      nextDueDate: formData.nextDueDate,
      category: formData.category,
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden animate-fade-in">
      <div className="bg-gray-900 dark:bg-black px-8 py-6 flex justify-between items-center">
        <div>
           <h2 className="text-xl font-bold text-white">
             {initialData ? 'Edit Subscription' : 'Add New Subscription'}
           </h2>
           <p className="text-gray-400 text-sm mt-1">
             {initialData ? 'Update subscription details' : 'Track a new recurring expense'}
           </p>
        </div>
        <button onClick={onCancel} className="text-gray-400 hover:text-white transition-colors">
          <X className="w-6 h-6" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        {error && (
          <div className="bg-red-50 dark:bg-red-900/30 border-l-4 border-red-500 p-4 rounded-r-md">
            <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Service Name</label>
            <input
              type="text"
              name="name"
              placeholder="e.g. Netflix, Spotify, Gym"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900 transition-all outline-none bg-gray-50 dark:bg-gray-700 focus:bg-white dark:focus:bg-gray-600 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Amount ({settings.currencySymbol})</label>
            <input
              type="number"
              name="amount"
              step="0.01"
              placeholder="0.00"
              value={formData.amount}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900 transition-all outline-none bg-gray-50 dark:bg-gray-700 focus:bg-white dark:focus:bg-gray-600 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Billing Cycle</label>
            <div className="relative">
              <select
                name="cycle"
                value={formData.cycle}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900 transition-all outline-none bg-gray-50 dark:bg-gray-700 focus:bg-white dark:focus:bg-gray-600 appearance-none cursor-pointer text-gray-900 dark:text-white"
              >
                {BILLING_CYCLES.map(cycle => (
                  <option key={cycle} value={cycle}>{cycle}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-gray-500 dark:text-gray-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Next Billing Date</label>
            <input
              type="date"
              name="nextDueDate"
              value={formData.nextDueDate}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900 transition-all outline-none bg-gray-50 dark:bg-gray-700 focus:bg-white dark:focus:bg-gray-600 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>

           <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category</label>
            <div className="relative">
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900 transition-all outline-none bg-gray-50 dark:bg-gray-700 focus:bg-white dark:focus:bg-gray-600 appearance-none cursor-pointer text-gray-900 dark:text-white"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-gray-500 dark:text-gray-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex items-center justify-end space-x-4">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 rounded-xl text-gray-600 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium shadow-lg shadow-blue-200 dark:shadow-blue-900/20 transition-all transform hover:scale-[1.02] flex items-center"
          >
            {initialData ? <Save className="w-5 h-5 mr-2" /> : <PlusCircle className="w-5 h-5 mr-2" />}
            {initialData ? 'Save Changes' : 'Add Subscription'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddSubscription;