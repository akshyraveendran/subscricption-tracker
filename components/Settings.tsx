import React from 'react';
import { AppSettings } from '../types';
import { CURRENCIES } from '../constants';
import { Moon, Sun, Bell, DollarSign, Save, Check } from 'lucide-react';

interface SettingsProps {
  settings: AppSettings;
  onSave: (settings: AppSettings) => void;
}

const Settings: React.FC<SettingsProps> = ({ settings, onSave }) => {
  const [formData, setFormData] = React.useState<AppSettings>(settings);
  const [showSuccess, setShowSuccess] = React.useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (name === 'currency') {
      const selectedCurrency = CURRENCIES.find(c => c.code === value);
      setFormData(prev => ({
        ...prev,
        currency: value,
        currencySymbol: selectedCurrency?.symbol || '$'
      }));
    } else if (type === 'checkbox') {
       const checked = (e.target as HTMLInputElement).checked;
       setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (type === 'number') {
       setFormData(prev => ({ ...prev, [name]: parseInt(value) || 0 }));
    } else {
       setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const toggleDarkMode = () => {
    setFormData(prev => ({ ...prev, isDarkMode: !prev.isDarkMode }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Application Settings</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Customize your SubTrack experience</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          
          {/* Appearance Section */}
          <section>
             <h3 className="text-sm uppercase tracking-wider text-gray-500 dark:text-gray-400 font-semibold mb-4 flex items-center">
               <Sun className="w-4 h-4 mr-2" /> Appearance
             </h3>
             <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 flex items-center justify-between border border-gray-100 dark:border-gray-700">
               <div>
                 <p className="font-medium text-gray-900 dark:text-white">Dark Mode</p>
                 <p className="text-sm text-gray-500 dark:text-gray-400">Switch between light and dark themes</p>
               </div>
               <button
                 type="button"
                 onClick={toggleDarkMode}
                 className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${formData.isDarkMode ? 'bg-blue-600' : 'bg-gray-200'}`}
               >
                 <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.isDarkMode ? 'translate-x-6' : 'translate-x-1'}`} />
               </button>
             </div>
          </section>

          {/* Preferences Section */}
          <section>
            <h3 className="text-sm uppercase tracking-wider text-gray-500 dark:text-gray-400 font-semibold mb-4 flex items-center">
              <DollarSign className="w-4 h-4 mr-2" /> Preferences
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Currency</label>
                <div className="relative">
                  <select
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900 transition-all outline-none bg-gray-50 dark:bg-gray-700 focus:bg-white dark:focus:bg-gray-600 text-gray-900 dark:text-white appearance-none cursor-pointer"
                  >
                    {CURRENCIES.map(c => (
                      <option key={c.code} value={c.code}>{c.label}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-gray-500 dark:text-gray-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <div className="flex items-center">
                     <Bell className="w-4 h-4 mr-2" />
                     Payment Reminder (Days Before)
                  </div>
                </label>
                <input
                  type="number"
                  name="reminderDays"
                  min="0"
                  max="30"
                  value={formData.reminderDays}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900 transition-all outline-none bg-gray-50 dark:bg-gray-700 focus:bg-white dark:focus:bg-gray-600 text-gray-900 dark:text-white"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  We'll show an alert in the dashboard when a payment is due within this many days.
                </p>
              </div>
            </div>
          </section>

          <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-end">
             {showSuccess && (
               <span className="text-green-600 dark:text-green-400 text-sm font-medium mr-4 flex items-center animate-fade-in">
                 <Check className="w-4 h-4 mr-1" /> Settings saved
               </span>
             )}
             <button
              type="submit"
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium shadow-lg shadow-blue-200 dark:shadow-blue-900/20 transition-all transform hover:scale-[1.02] flex items-center"
            >
              <Save className="w-5 h-5 mr-2" />
              Save Settings
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default Settings;