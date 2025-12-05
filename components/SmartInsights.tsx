import React, { useMemo } from 'react';
import { Subscription, BillingCycle, Category, AppSettings } from '../types';
import { Lightbulb, TrendingUp, TrendingDown, Minus, ArrowRight, Wallet, Sparkles } from 'lucide-react';

interface SmartInsightsProps {
  subscriptions: Subscription[];
  currentMonthSpend: number;
  previousMonthSpend: number;
  settings: AppSettings;
}

const SmartInsights: React.FC<SmartInsightsProps> = ({ 
  subscriptions, 
  currentMonthSpend, 
  previousMonthSpend,
  settings
}) => {
  const { currencySymbol } = settings;
  
  // 1. Calculate Trend Percentage
  const trendPercentage = useMemo(() => {
    if (previousMonthSpend === 0) return currentMonthSpend > 0 ? 100 : 0;
    return ((currentMonthSpend - previousMonthSpend) / previousMonthSpend) * 100;
  }, [currentMonthSpend, previousMonthSpend]);

  // 2. Generate Recommendations/Insights
  const insights = useMemo(() => {
    const tips: { icon: any; text: string; color: string; darkColor?: string }[] = [];

    // Insight: High Subscription Count
    if (subscriptions.length > 5) {
      tips.push({
        icon: Sparkles,
        text: `You have ${subscriptions.length} active subscriptions. Consider cancelling low-usage ones to save money.`,
        color: 'text-indigo-600 bg-indigo-50',
        darkColor: 'dark:text-indigo-400 dark:bg-indigo-900/30'
      });
    }

    // Insight: Weekly Billing Warning
    const weeklySubs = subscriptions.filter(s => s.cycle === BillingCycle.Weekly);
    if (weeklySubs.length > 0) {
      tips.push({
        icon: Wallet,
        text: `You have ${weeklySubs.length} weekly subscription(s). Switching to monthly billing could be cheaper.`,
        color: 'text-amber-600 bg-amber-50',
        darkColor: 'dark:text-amber-400 dark:bg-amber-900/30'
      });
    }

    // Insight: Top Spender
    if (subscriptions.length > 0) {
      const sortedByCost = [...subscriptions].sort((a, b) => b.amount - a.amount);
      const topSub = sortedByCost[0];
      if (topSub.amount > 50) {
        tips.push({
          icon: ArrowRight,
          text: `${topSub.name} is your highest expense at ${currencySymbol}${topSub.amount}. Is it still essential?`,
          color: 'text-blue-600 bg-blue-50',
          darkColor: 'dark:text-blue-400 dark:bg-blue-900/30'
        });
      }
    }

    // Insight: Category Concentration
    const categoryTotals: Record<string, number> = {};
    subscriptions.forEach(sub => {
       categoryTotals[sub.category] = (categoryTotals[sub.category] || 0) + sub.amount;
    });
    
    // Find if any category is > 40% of spend
    Object.entries(categoryTotals).forEach(([cat, amount]) => {
      if (currentMonthSpend > 0 && (amount / currentMonthSpend) > 0.40) {
        tips.push({
          icon: Lightbulb,
          text: `You spend ${((amount / currentMonthSpend) * 100).toFixed(0)}% of your budget on ${cat}. Look for bundles or family plans.`,
          color: 'text-purple-600 bg-purple-50',
          darkColor: 'dark:text-purple-400 dark:bg-purple-900/30'
        });
      }
    });

    // Fallback if no specific insights
    if (tips.length === 0 && subscriptions.length > 0) {
       tips.push({
        icon: Sparkles,
        text: "Great job tracking! Regular audits of your subscriptions help keep finances healthy.",
        color: 'text-green-600 bg-green-50',
        darkColor: 'dark:text-green-400 dark:bg-green-900/30'
      });
    }

    return tips.slice(0, 3); // Limit to top 3 insights
  }, [subscriptions, currentMonthSpend, currencySymbol]);

  if (subscriptions.length === 0) return null;

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-white dark:from-gray-800 dark:to-gray-800 p-6 rounded-2xl shadow-sm border border-indigo-100 dark:border-gray-700 flex flex-col md:flex-row gap-6 animate-fade-in transition-colors">
      
      {/* Left: Trend Stat */}
      <div className="md:w-1/3 flex flex-col justify-center border-b md:border-b-0 md:border-r border-indigo-100 dark:border-gray-700 pb-4 md:pb-0 md:pr-6">
        <div className="flex items-center space-x-2 text-indigo-900 dark:text-indigo-400 mb-1">
          <Lightbulb className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
          <h3 className="font-bold text-lg">Smart Insights</h3>
        </div>
        
        <div className="mt-3">
          <div className="flex items-end space-x-2">
            <span className="text-4xl font-bold text-gray-900 dark:text-white">{Math.abs(trendPercentage).toFixed(1)}%</span>
            <div className={`flex items-center mb-1.5 text-sm font-bold ${trendPercentage > 0 ? 'text-red-500' : trendPercentage < 0 ? 'text-green-500' : 'text-gray-400'}`}>
              {trendPercentage > 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : trendPercentage < 0 ? <TrendingDown className="w-4 h-4 mr-1" /> : <Minus className="w-4 h-4 mr-1" />}
              {trendPercentage > 0 ? 'Increase' : trendPercentage < 0 ? 'Decrease' : 'No Change'}
            </div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">vs. last month's spending</p>
        </div>
      </div>

      {/* Right: Recommendations List */}
      <div className="md:w-2/3 flex flex-col justify-center space-y-3">
        {insights.map((insight, index) => {
          const Icon = insight.icon;
          return (
            <div key={index} className="flex items-start p-3 bg-white dark:bg-gray-750 rounded-xl border border-gray-100 dark:border-gray-600 shadow-sm transition-colors">
              <div className={`p-2 rounded-lg mr-3 shrink-0 ${insight.color} ${insight.darkColor}`}>
                <Icon className="w-4 h-4" />
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300 font-medium py-1">{insight.text}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SmartInsights;