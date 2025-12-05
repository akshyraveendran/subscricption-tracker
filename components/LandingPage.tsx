
import React from 'react';
import { ArrowRight, PieChart, Bell, Shield, Zap, LayoutDashboard, List } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">
      {/* Navbar */}
      <nav className="border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
             <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-200 dark:shadow-blue-900/20">
              S
            </div>
            <span className="font-bold text-2xl text-gray-900 dark:text-white tracking-tight">SubTrack</span>
          </div>
          <div>
            <button 
              onClick={onGetStarted}
              className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              Log In
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 lg:pt-32 lg:pb-24 text-center">
        <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-6">
          Master Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Subscriptions</span>
        </h1>
        <p className="text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          Stop losing money on forgotten services. Track, manage, and optimize your recurring expenses in one beautiful dashboard.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onGetStarted}
            className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-lg shadow-xl shadow-blue-200 dark:shadow-blue-900/20 transition-all transform hover:scale-105 flex items-center"
          >
            Get Started for Free <ArrowRight className="ml-2 w-5 h-5" />
          </button>
           <button
            className="px-8 py-4 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-xl font-semibold text-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            Learn More
          </button>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="bg-gray-50 dark:bg-gray-800/50 py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Everything you need to stay in control</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              Our comprehensive tools help you visualize your spending habits and never miss a payment again.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard 
              icon={LayoutDashboard} 
              title="Visual Dashboard" 
              description="See your monthly and yearly spend at a glance with beautiful interactive charts." 
            />
            <FeatureCard 
              icon={Bell} 
              title="Smart Reminders" 
              description="Get notified before payments are due so you're never caught off guard." 
            />
             <FeatureCard 
              icon={PieChart} 
              title="Spending Insights" 
              description="Understand where your money goes with category breakdowns and trend analysis." 
            />
            <FeatureCard 
              icon={List} 
              title="Easy Management" 
              description="Add, edit, and organize all your subscriptions in a clean, sortable list." 
            />
             <FeatureCard 
              icon={Zap} 
              title="Smart Recommendations" 
              description="Identify unused services and potential savings with intelligent tips." 
            />
             <FeatureCard 
              icon={Shield} 
              title="Private & Secure" 
              description="Your data is stored locally in your browser. We don't track your personal info." 
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
             <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
              S
            </div>
            <span className="font-bold text-xl text-gray-900 dark:text-white">SubTrack</span>
          </div>
          <div className="text-gray-500 dark:text-gray-400 text-sm">
            &copy; {new Date().getFullYear()} SubTrack. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon: Icon, title, description }: { icon: any, title: string, description: string }) => (
  <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all duration-300 group">
    <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/30 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
      <Icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
    </div>
    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{title}</h3>
    <p className="text-gray-500 dark:text-gray-400 leading-relaxed">
      {description}
    </p>
  </div>
);

export default LandingPage;
