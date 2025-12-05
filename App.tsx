
import React, { useState, useEffect } from 'react';
import { Subscription, ViewState, BillingCycle, AppSettings } from './types';
import { getStoredSubscriptions, saveSubscriptions, getStoredSettings, saveSettings } from './services/storage';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import SubscriptionList from './components/SubscriptionList';
import AddSubscription from './components/AddSubscription';
import Settings from './components/Settings';
import LandingPage from './components/LandingPage';

const App: React.FC = () => {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [settings, setAppSettings] = useState<AppSettings>(getStoredSettings());
  // Start on the Landing Page
  const [currentView, setCurrentView] = useState<ViewState>('landing');
  const [isLoading, setIsLoading] = useState(true);
  const [editingSubscription, setEditingSubscription] = useState<Subscription | null>(null);

  // Apply Dark Mode Class
  useEffect(() => {
    if (settings.isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.isDarkMode]);

  // Load data on mount and handle auto-rollover for overdue items
  useEffect(() => {
    const data = getStoredSubscriptions();
    
    // Auto-update logic for past due subscriptions
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize today to midnight
    
    let changed = false;
    const updatedData = data.map(sub => {
        let dueDate = new Date(sub.nextDueDate);
        let wasUpdated = false;
        
        // If the due date is strictly in the past (yesterday or before),
        // we assume it was paid/renewed and advance the date.
        // If it is due today, we leave it as is so the user sees it's due today.
        while (dueDate < today) {
            wasUpdated = true;
            switch(sub.cycle) {
                case BillingCycle.Weekly:
                  dueDate.setDate(dueDate.getDate() + 7);
                  break;
                case BillingCycle.Monthly:
                  dueDate.setMonth(dueDate.getMonth() + 1);
                  break;
                case BillingCycle.Quarterly:
                  dueDate.setMonth(dueDate.getMonth() + 3);
                  break;
                case BillingCycle.Yearly:
                  dueDate.setFullYear(dueDate.getFullYear() + 1);
                  break;
            }
        }
        
        if (wasUpdated) {
            changed = true;
            return { ...sub, nextDueDate: dueDate.toISOString() };
        }
        return sub;
    });

    setSubscriptions(updatedData);
    if (changed) {
        saveSubscriptions(updatedData);
    }
    setIsLoading(false);
  }, []);

  // Handler to add or update subscription
  const handleSaveSubscription = (subData: Omit<Subscription, 'id' | 'createdAt'>) => {
    let updatedSubs: Subscription[];
    
    if (editingSubscription) {
      // Update existing
      updatedSubs = subscriptions.map(sub => 
        sub.id === editingSubscription.id 
          ? { ...sub, ...subData } 
          : sub
      );
    } else {
      // Create new
      const newSub: Subscription = {
        ...subData,
        id: crypto.randomUUID(), // Native UUID generation
        createdAt: new Date().toISOString(),
      };
      updatedSubs = [...subscriptions, newSub];
    }

    setSubscriptions(updatedSubs);
    saveSubscriptions(updatedSubs);
    setEditingSubscription(null);
    setCurrentView('list');
  };

  // Handler to delete subscription
  const handleDeleteSubscription = (id: string) => {
    if (window.confirm("Are you sure you want to delete this subscription?")) {
      const updated = subscriptions.filter(s => s.id !== id);
      setSubscriptions(updated);
      saveSubscriptions(updated);
    }
  };

  // Handler to start editing
  const handleEditSubscription = (sub: Subscription) => {
    setEditingSubscription(sub);
    setCurrentView('add');
  };

  // Handler to cancel adding/editing
  const handleCancel = () => {
    setEditingSubscription(null);
    setCurrentView('dashboard');
  };

  // Handler to save settings
  const handleSaveSettings = (newSettings: AppSettings) => {
    setAppSettings(newSettings);
    saveSettings(newSettings);
  };

  // Reset editing state when switching to 'add' view manually via menu
  useEffect(() => {
    if (currentView === 'add' && !editingSubscription) {
      // Logic handled by key in AddSubscription component
    } else if (currentView !== 'add') {
      setEditingSubscription(null);
    }
  }, [currentView, editingSubscription]);

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Render Landing Page if view is 'landing'
  if (currentView === 'landing') {
    return <LandingPage onGetStarted={() => setCurrentView('dashboard')} />;
  }

  // Render Main App Layout
  return (
    <Layout currentView={currentView} onChangeView={(view) => {
      if (view === 'add') setEditingSubscription(null); // Clear edit state if clicking "Add New"
      setCurrentView(view);
    }}>
      {currentView === 'dashboard' && (
        <Dashboard 
          subscriptions={subscriptions} 
          onChangeView={setCurrentView}
          settings={settings}
        />
      )}
      {currentView === 'list' && (
        <SubscriptionList 
          subscriptions={subscriptions} 
          onDelete={handleDeleteSubscription} 
          onEdit={handleEditSubscription}
          settings={settings}
        />
      )}
      {currentView === 'add' && (
        <AddSubscription 
          key={editingSubscription ? editingSubscription.id : 'new'}
          onSave={handleSaveSubscription} 
          onCancel={handleCancel} 
          initialData={editingSubscription}
          existingSubscriptions={subscriptions}
          settings={settings}
        />
      )}
      {currentView === 'settings' && (
        <Settings 
          settings={settings}
          onSave={handleSaveSettings}
        />
      )}
    </Layout>
  );
};

export default App;
