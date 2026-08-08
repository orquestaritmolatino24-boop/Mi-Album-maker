import React from 'react';
import { BookOpen, BarChart3, Settings } from 'lucide-react';
import { AppNavTab } from '../types';
import { triggerHaptic } from '../utils/haptics';

interface BottomNavProps {
  activeTab: AppNavTab;
  onSelectTab: (tab: AppNavTab) => void;
  albumCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  albumCount,
}) => {
  const tabs: { id: AppNavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'albums', label: 'Álbumes', icon: BookOpen },
    { id: 'stats', label: 'Estadísticas', icon: BarChart3 },
    { id: 'settings', label: 'Configuración', icon: Settings },
  ];

  const handleTabClick = (tabId: AppNavTab) => {
    triggerHaptic('light');
    onSelectTab(tabId);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-800 pb-safe shadow-2xl">
      <div className="max-w-md mx-auto flex items-center justify-around h-16 px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`relative flex flex-col items-center justify-center w-full h-full py-1 rounded-xl transition-all duration-200 active:scale-95 ${
                isActive
                  ? 'text-emerald-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {/* Active Tab Pill Indicator */}
              <div
                className={`flex items-center justify-center px-4 py-1 rounded-full transition-all duration-300 ${
                  isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-transparent'
                }`}
              >
                <Icon className={`w-5 h-5 transition-transform duration-200 ${isActive ? 'scale-110' : ''}`} />
                {tab.id === 'albums' && albumCount > 0 && (
                  <span className="absolute top-1.5 right-6 w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                )}
              </div>
              <span className="text-[11px] mt-0.5 tracking-wide font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
