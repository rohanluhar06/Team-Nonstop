import React, { useState, useEffect } from 'react';
import { Moon, Sun, Monitor, Bell, Shield, Key } from 'lucide-react';
import { showToast } from '../utils/toast';

const Settings = () => {
  const [theme, setTheme] = useState(() => {
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme) return storedTheme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const [notifications, setNotifications] = useState(true);

  // Sync theme with DOM if changed externally (though rare)
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    showToast.success(`Theme updated to ${newTheme} mode`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Settings Sidebar */}
        <div className="col-span-1 space-y-2">
          <button className="w-full flex items-center space-x-3 px-4 py-3 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400 rounded-lg font-medium transition-colors">
            <Monitor size={20} />
            <span>Appearance</span>
          </button>
          <button className="w-full flex items-center space-x-3 px-4 py-3 text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-dark-800 rounded-lg font-medium transition-colors">
            <Bell size={20} />
            <span>Notifications</span>
          </button>
          <button className="w-full flex items-center space-x-3 px-4 py-3 text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-dark-800 rounded-lg font-medium transition-colors">
            <Shield size={20} />
            <span>Security</span>
          </button>
          <button className="w-full flex items-center space-x-3 px-4 py-3 text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-dark-800 rounded-lg font-medium transition-colors">
            <Key size={20} />
            <span>API Keys</span>
          </button>
        </div>

        {/* Settings Content */}
        <div className="col-span-1 md:col-span-2 space-y-6">
          {/* Appearance Section */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 border-b border-gray-100 dark:border-gray-700 pb-2">Appearance</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-800 dark:text-gray-200">Theme Preference</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Choose how CoreInventory looks to you.</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <button 
                  onClick={() => toggleTheme('light')}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                    theme === 'light' 
                      ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' 
                      : 'border-gray-200 dark:border-gray-700 text-gray-500 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <Sun size={28} className="mb-2" />
                  <span className="font-medium">Light</span>
                </button>

                <button 
                  onClick={() => toggleTheme('dark')}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                    theme === 'dark' 
                      ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' 
                      : 'border-gray-200 dark:border-gray-700 text-gray-500 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <Moon size={28} className="mb-2" />
                  <span className="font-medium">Dark</span>
                </button>
              </div>
            </div>
          </div>

          {/* Notifications Placeholder */}
          <div className="card p-6 opacity-70">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 border-b border-gray-100 dark:border-gray-700 pb-2">Notifications</h3>
            
            <div className="flex items-center justify-between py-2">
              <div>
                <h4 className="font-medium text-gray-800 dark:text-gray-200">Email Alerts</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400">Receive emails for low stock warnings.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={notifications} 
                  onChange={() => setNotifications(!notifications)} 
                />
                <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600 dark:bg-gray-700 dark:peer-checked:bg-primary-500"></div>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
