import React from 'react';
import { ViewState } from '../types';
import { LayoutDashboard, List, Plus, LogOut, Settings } from 'lucide-react';

interface LayoutProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ currentView, onChangeView, children }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'list', label: 'All Subscriptions', icon: List },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-[#f8fafc] dark:bg-[#0f172a] transition-colors duration-300">
      {/* Sidebar */}
      <aside className="w-20 lg:w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col fixed h-full z-10 transition-all duration-300">
        <div className="h-20 flex items-center justify-center lg:justify-start lg:px-8 border-b border-gray-100 dark:border-gray-700">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-md">
            S
          </div>
          <span className="hidden lg:block ml-3 font-bold text-xl text-gray-800 dark:text-white tracking-tight">SubTrack</span>
        </div>

        <nav className="flex-1 py-8 px-4 space-y-2">
          {navItems.map((item) => {
            const isActive = currentView === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onChangeView(item.id as ViewState)}
                className={`w-full flex items-center p-3 rounded-xl transition-all duration-200 group ${
                  isActive 
                    ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 shadow-sm' 
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                <Icon className={`w-6 h-6 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300'}`} />
                <span className="hidden lg:block ml-3 font-medium">{item.label}</span>
              </button>
            );
          })}
          
           <div className="pt-4 mt-4 border-t border-gray-100 dark:border-gray-700">
              <button
                onClick={() => onChangeView('add')}
                className={`w-full flex items-center p-3 rounded-xl transition-all duration-200 group ${
                    currentView === 'add'
                    ? 'bg-gray-900 dark:bg-gray-700 text-white shadow-md'
                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-200 dark:shadow-none'
                }`}
              >
                <Plus className="w-6 h-6" />
                <span className="hidden lg:block ml-3 font-medium">New Subscription</span>
              </button>
           </div>
        </nav>

        <div className="p-4 border-t border-gray-100 dark:border-gray-700">
          <button className="w-full flex items-center p-3 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition-colors">
            <LogOut className="w-6 h-6" />
            <span className="hidden lg:block ml-3 font-medium">Log Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-20 lg:ml-64 p-4 lg:p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          <header className="mb-8 flex justify-between items-end">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                {currentView === 'dashboard' && 'Dashboard'}
                {currentView === 'list' && 'Your Subscriptions'}
                {currentView === 'add' && 'Add New'}
                {currentView === 'settings' && 'Settings'}
              </h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1">
                {currentView === 'dashboard' && 'Overview of your recurring expenses'}
                {currentView === 'list' && 'Manage and organize your subscriptions'}
                {currentView === 'add' && 'Enter details for a new subscription'}
                {currentView === 'settings' && 'Manage your preferences'}
              </p>
            </div>
            <div className="hidden md:block text-right">
               <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
          </header>
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;