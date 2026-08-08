import React from 'react';
import { ArrowLeft, Moon, Sun, Layers } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

interface TopBarProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  actionButton?: React.ReactNode;
}

export const TopBar: React.FC<TopBarProps> = ({
  title,
  subtitle,
  showBack = false,
  onBack,
  isDarkMode,
  onToggleDarkMode,
  actionButton,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 pt-safe px-4 py-3 transition-colors duration-200">
      <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {showBack && onBack ? (
            <button
              onClick={() => {
                triggerHaptic('light');
                onBack();
              }}
              className="p-2 -ml-1 rounded-full text-slate-300 hover:text-white hover:bg-slate-800/80 active:bg-slate-700 transition-all"
              aria-label="Volver"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          ) : (
            <div className="p-2 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 shadow-md shadow-emerald-500/20">
              <Layers className="w-5 h-5 font-bold" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-bold text-white tracking-tight leading-tight truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs text-slate-400 truncate leading-none mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {actionButton}

          <button
            onClick={() => {
              triggerHaptic('light');
              onToggleDarkMode();
            }}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 active:bg-slate-700 transition-all"
            title={isDarkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-label="Modo de color"
          >
            {isDarkMode ? (
              <Sun className="w-5 h-5 text-amber-400 transition-transform duration-300 hover:rotate-45" />
            ) : (
              <Moon className="w-5 h-5 text-indigo-400 transition-transform duration-300 hover:-rotate-12" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
