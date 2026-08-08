import React, { useRef, useState } from 'react';
import { Moon, Sun, Download, Upload, Trash2, Smartphone, ShieldCheck, Sparkles, Check, RefreshCw, Info } from 'lucide-react';
import { AppSettings } from '../types';
import { exportBackup, importBackup, clearAllData } from '../services/storage';
import { triggerHaptic } from '../utils/haptics';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
  onLoadDemoAlbum: () => void;
  onDataRestored: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onLoadDemoAlbum,
  onDataRestored,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleExport = async () => {
    try {
      triggerHaptic('success');
      const jsonStr = await exportBackup();
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `mi-album-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setStatusMessage({ type: 'success', text: 'Copia de seguridad descargada exitosamente.' });
    } catch {
      setStatusMessage({ type: 'error', text: 'Error al exportar los datos.' });
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      triggerHaptic('light');
      const reader = new FileReader();
      reader.onload = async (event) => {
        const text = event.target?.result as string;
        const res = await importBackup(text);
        if (res.success) {
          triggerHaptic('success');
          setStatusMessage({ type: 'success', text: res.message });
          onDataRestored();
        } else {
          triggerHaptic('error');
          setStatusMessage({ type: 'error', text: res.message });
        }
      };
      reader.readAsText(file);
    } catch {
      setStatusMessage({ type: 'error', text: 'Error al leer el archivo JSON.' });
    }
  };

  const handleClearAll = async () => {
    triggerHaptic('heavy');
    if (confirm('⚠️ ¿Estás seguro de que deseas ELIMINAR TODOS tus álbumes y datos de figuritas?\nEsta acción es irreversible.')) {
      if (confirm('Segunda confirmación: Esto borrará permanentemente todo.')) {
        await clearAllData();
        triggerHaptic('success');
        setStatusMessage({ type: 'success', text: 'Todos los datos se han borrado correctamente.' });
        onDataRestored();
      }
    }
  };

  return (
    <div className="pb-28 space-y-5 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-slate-800/90 dark:bg-slate-900/90 rounded-3xl p-5 border border-slate-700/80 shadow-xl space-y-4">
        <h2 className="text-xl font-extrabold text-white tracking-tight">Configuración</h2>

        {statusMessage && (
          <div
            className={`p-3.5 rounded-2xl text-xs font-bold flex items-center justify-between gap-2 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
            }`}
          >
            <span>{statusMessage.text}</span>
            <button onClick={() => setStatusMessage(null)} className="text-xs font-extrabold">
              ✕
            </button>
          </div>
        )}

        {/* Theme Settings */}
        <div className="space-y-3 pt-2">
          <label className="block text-xs font-semibold text-slate-300">Apariencia y Tema</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                triggerHaptic('light');
                onUpdateSettings({ ...settings, theme: 'dark' });
              }}
              className={`p-3 rounded-2xl border text-xs font-bold flex items-center gap-2 transition-all ${
                settings.theme === 'dark'
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Moon className="w-4 h-4 text-indigo-400" />
              <span>🌙 Modo Oscuro</span>
            </button>

            <button
              onClick={() => {
                triggerHaptic('light');
                onUpdateSettings({ ...settings, theme: 'light' });
              }}
              className={`p-3 rounded-2xl border text-xs font-bold flex items-center gap-2 transition-all ${
                settings.theme === 'light'
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sun className="w-4 h-4 text-amber-400" />
              <span>☀️ Modo Claro</span>
            </button>
          </div>
        </div>
      </div>

      {/* Backup & Data Section */}
      <div className="bg-slate-800/90 dark:bg-slate-900/90 rounded-3xl p-5 border border-slate-700/80 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white">Copias de Seguridad e Importación</h3>

        <div className="space-y-2.5">
          <button
            onClick={handleExport}
            className="w-full py-3 px-4 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs flex items-center justify-between active:scale-98 transition-all"
          >
            <div className="flex items-center gap-2.5">
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Exportar Copia de Seguridad (JSON)</span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">Descargar</span>
          </button>

          <button
            onClick={() => {
              triggerHaptic('light');
              fileInputRef.current?.click();
            }}
            className="w-full py-3 px-4 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs flex items-center justify-between active:scale-98 transition-all"
          >
            <div className="flex items-center gap-2.5">
              <Upload className="w-4 h-4 text-cyan-400" />
              <span>Importar Álbum o Datos (JSON)</span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">Seleccionar</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            accept=".json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            onClick={() => {
              triggerHaptic('medium');
              onLoadDemoAlbum();
            }}
            className="w-full py-3 px-4 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-bold text-xs flex items-center justify-between active:scale-98 transition-all"
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Cargar Álbum de Demostración</span>
            </div>
            <span className="text-[10px] text-amber-400">Mundial 2026</span>
          </button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-slate-800/90 dark:bg-slate-900/90 rounded-3xl p-5 border border-rose-500/30 shadow-xl space-y-3">
        <h3 className="text-base font-bold text-rose-400">Zona de Riesgo</h3>
        <p className="text-xs text-slate-400">
          Esta acción borrará permanentemente todos tus álbumes almacenados localmente.
        </p>

        <button
          onClick={handleClearAll}
          className="w-full py-3 px-4 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/40 text-rose-400 font-bold text-xs flex items-center justify-center gap-2 active:scale-98 transition-all"
        >
          <Trash2 className="w-4 h-4" />
          <span>Eliminar Todos los Datos</span>
        </button>
      </div>

      {/* App Info & Mobile PWA / APK Details */}
      <div className="bg-slate-800/90 dark:bg-slate-900/90 rounded-3xl p-5 border border-slate-700/80 shadow-xl space-y-3">
        <div className="flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-emerald-400" />
          <h3 className="text-base font-bold text-white">Información de la Aplicación</h3>
        </div>

        <div className="space-y-2 text-xs text-slate-300">
          <div className="flex justify-between py-1 border-b border-slate-800">
            <span className="text-slate-400">Nombre:</span>
            <span className="font-bold text-white">Mi Álbum</span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-800">
            <span className="text-slate-400">Versión:</span>
            <span className="font-mono text-emerald-400">1.0.0 (Capacitor & PWA Ready)</span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-800">
            <span className="text-slate-400">Almacenamiento:</span>
            <span className="text-white">Local-First (IndexedDB / Offline)</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-slate-400">Privacidad:</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> 100% Privado
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
