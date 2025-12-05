import React, { useMemo } from 'react';
import { Subscription, BillingCycle, Category, ViewState, AppSettings } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '../constants';
import { TrendingUp, Calendar, DollarSign, ArrowRight, BarChart3 } from 'lucide-react';
import AlertBanner from './AlertBanner';
import SmartInsights from './SmartInsights';

interface DashboardProps {
  subscriptions: Subscription[];
  onChangeView: (view: ViewState) => void;
  settings: AppSettings;
}

const Dashboard: React.FC<DashboardProps> = ({ subscriptions, onChangeView, settings }) => {
  const { currencySymbol } = settings;
  
  // Calculate stats with precise conversion logic
  const stats = useMemo(() => {
    let monthlyTotal = 0;

    subscriptions.forEach(sub => {
      let monthlyCost = 0;
      switch (sub.cycle) {
        case BillingCycle.Weekly:
          monthlyCost = (sub.amount * 52) / 12; // Precise weekly to monthly
          break;
        case BillingCycle.Monthly:
          monthlyCost = sub.amount;
          break;
        case BillingCycle.Quarterly:
          monthlyCost = sub.amount / 3;
          break;
        case BillingCycle.Yearly:
          monthlyCost = sub.amount / 12;
          break;
      }
      monthlyTotal += monthlyCost;
    });

    return {
      monthlyTotal,
      yearlyTotal: monthlyTotal * 12,
      activeCount: subscriptions.length
    };
  }, [subscriptions]);

  // Calculate Monthly Spending History for the last 6 months
  const spendingHistory = useMemo(() => {
    const data = [];
    const today = new Date();
    
    // Iterate for the last 6 months (5 months ago to current month)
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthLabel = d.toLocaleString('default', { month: 'short' });
      const endOfMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0); 
      endOfMonth.setHours(23, 59, 59, 999);

      const total = subscriptions.reduce((acc, sub) => {
        // If sub has no createdAt (legacy), assume it's always been there. 
        // Otherwise check if it existed by end of that month.
        const createdDate = sub.createdAt ? new Date(sub.createdAt) : new Date(0);
        
        if (createdDate <= endOfMonth) {
          let monthlyCost = 0;
          switch (sub.cycle) {
            case BillingCycle.Weekly: monthlyCost = (sub.amount * 52) / 12; break;
            case BillingCycle.Monthly: monthlyCost = sub.amount; break;
            case BillingCycle.Quarterly: monthlyCost = sub.amount / 3; break;
            case BillingCycle.Yearly: monthlyCost = sub.amount / 12; break;
          }
          return acc + monthlyCost;
        }
        return acc;
      }, 0);

      data.push({ name: monthLabel, amount: parseFloat(total.toFixed(2)) });
    }
    return data;
  }, [subscriptions]);

  // Extract current and previous month spend for Smart Insights
  const currentMonthSpend = spendingHistory[5]?.amount || 0;
  const previousMonthSpend = spendingHistory[4]?.amount || 0;

  // Prepare chart data grouping by category
  const categoryData = useMemo(() => {
    const data: Record<string, number> = {};
    subscriptions.forEach(sub => {
       // Normalized to monthly cost for the chart
      let weight = 0;
      switch (sub.cycle) {
        case BillingCycle.Weekly: weight = (sub.amount * 52) / 12; break;
        case BillingCycle.Monthly: weight = sub.amount; break;
        case BillingCycle.Quarterly: weight = sub.amount / 3; break;
        case BillingCycle.Yearly: weight = sub.amount / 12; break;
      }
      data[sub.category] = (data[sub.category] || 0) + weight;
    });

    return Object.entries(data)
      .map(([name, value]) => ({ name, value }))
      .filter(item => item.value > 0)
      .sort((a, b) => b.value - a.value); // Sort categories by spend
  }, [subscriptions]);

  const totalCategorySpend = useMemo(() => {
    return categoryData.reduce((acc, item) => acc + item.value, 0);
  }, [categoryData]);

  // Sort upcoming subscriptions by date
  const upcoming = useMemo(() => {
    return [...subscriptions].sort((a, b) => 
      new Date(a.nextDueDate).getTime() - new Date(b.nextDueDate).getTime()
    ).slice(0, 3);
  }, [subscriptions]);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (subscriptions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 mt-6 animate-fade-in">
        <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-full mb-4">
          <TrendingUp className="w-8 h-8 text-blue-500" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No subscriptions yet</h3>
        <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm">
          Start tracking your recurring expenses to get better insights into your spending.
        </p>
        <button 
          onClick={() => onChangeView('add')}
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
        >
          Add Your First Subscription
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <AlertBanner subscriptions={subscriptions} settings={settings} />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-3 mb-2">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <DollarSign className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Monthly Cost</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{currencySymbol}{stats.monthlyTotal.toFixed(2)}</p>
          <p className="text-xs text-gray-400 mt-1">Estimated recurring spend</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-3 mb-2">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <Calendar className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Yearly Projection</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{currencySymbol}{stats.yearlyTotal.toFixed(2)}</p>
          <p className="text-xs text-gray-400 mt-1">If all subscriptions persist</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
           <div className="flex items-center space-x-3 mb-2">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Subscriptions</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.activeCount}</p>
          <p className="text-xs text-gray-400 mt-1">Services being tracked</p>
        </div>
      </div>

      {/* Smart Insights */}
      <SmartInsights 
        subscriptions={subscriptions}
        currentMonthSpend={currentMonthSpend}
        previousMonthSpend={previousMonthSpend}
        settings={settings}
      />

      {/* Spending History Chart */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center space-x-2 mb-6">
          <BarChart3 className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Spending History (Last 6 Months)</h3>
        </div>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={spendingHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={settings.isDarkMode ? '#374151' : '#f3f4f6'} />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: settings.isDarkMode ? '#9ca3af' : '#6b7280', fontSize: 12 }} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: settings.isDarkMode ? '#9ca3af' : '#6b7280', fontSize: 12 }}
                tickFormatter={(value) => `${currencySymbol}${value}`}
              />
              <Tooltip 
                cursor={{ fill: settings.isDarkMode ? '#1f2937' : '#f9fafb' }}
                contentStyle={{ 
                  backgroundColor: settings.isDarkMode ? '#1f2937' : 'white', 
                  borderRadius: '8px', 
                  border: settings.isDarkMode ? '1px solid #374151' : '1px solid #f3f4f6',
                  color: settings.isDarkMode ? 'white' : 'black'
                }}
                itemStyle={{ color: settings.isDarkMode ? '#e5e7eb' : '#111827', fontWeight: 500 }}
                formatter={(value: number) => [`${currencySymbol}${value.toFixed(2)}`, 'Total Spending']}
              />
              <Bar 
                dataKey="amount" 
                fill="#3b82f6" 
                radius={[6, 6, 0, 0]} 
                barSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Chart Section */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Spending by Category</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name as Category] || '#9ca3af'} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => {
                    const percent = totalCategorySpend > 0 ? ((value / totalCategorySpend) * 100).toFixed(1) : "0.0";
                    return [`${currencySymbol}${value.toFixed(2)} (${percent}%)`, 'Monthly Est.'];
                  }}
                  contentStyle={{ 
                    backgroundColor: settings.isDarkMode ? '#1f2937' : 'white', 
                    borderRadius: '8px', 
                    border: settings.isDarkMode ? '1px solid #374151' : '1px solid #f3f4f6',
                  }}
                  itemStyle={{ color: settings.isDarkMode ? '#e5e7eb' : '#111827', fontWeight: 500 }}
                />
                <Legend wrapperStyle={{ color: settings.isDarkMode ? '#9ca3af' : 'inherit' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming List */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Upcoming Payments</h3>
            <button 
              onClick={() => onChangeView('list')}
              className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 flex items-center font-medium"
            >
              View all <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>
          
          <div className="flex-1 space-y-4">
            {upcoming.length > 0 ? (
              upcoming.map(sub => {
                const Icon = CATEGORY_ICONS[sub.category];
                return (
                  <div key={sub.id} className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-xl transition-colors border border-gray-50 dark:border-gray-700/50">
                    <div className="flex items-center space-x-4">
                      <div className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{sub.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{sub.category} • {sub.cycle}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900 dark:text-white">{currencySymbol}{sub.amount.toFixed(2)}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(sub.nextDueDate)}</p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-500 text-sm">
                <Calendar className="w-8 h-8 mb-2 opacity-50" />
                No upcoming payments
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;