import React, { useState, useEffect } from 'react';
import { Plus, BookOpen, Layers, Sparkles, Trophy, ArrowRight } from 'lucide-react';
import { Album, AppNavTab, AppSettings } from './types';
import {
  getAlbums,
  saveAlbum,
  deleteAlbum,
  getSettings,
  saveSettings,
} from './services/storage';
import { createDemoMundialAlbum } from './services/demoData';
import { TopBar } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { AlbumCard } from './components/AlbumCard';
import { AlbumDetailView } from './components/AlbumDetailView';
import { StatsView } from './components/StatsView';
import { SettingsView } from './components/SettingsView';
import { CreateAlbumModal } from './components/CreateAlbumModal';
import { triggerHaptic } from './utils/haptics';

export default function App() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [activeAlbum, setActiveAlbum] = useState<Album | null>(null);
  const [activeTab, setActiveTab] = useState<AppNavTab>('albums');
  const [settings, setSettingsState] = useState<AppSettings>({
    theme: 'dark',
    vibrateOnClick: true,
    compactGrid: false,
    showStickerNames: true,
  });
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [albumToEdit, setAlbumToEdit] = useState<Album | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load initial data from local storage
  useEffect(() => {
    async function loadData() {
      try {
        const loadedAlbums = await getAlbums();
        const loadedSettings = await getSettings();
        setAlbums(loadedAlbums);
        setSettingsState(loadedSettings);
      } catch (err) {
        console.error('Error loading initial data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  // Update theme class on HTML element
  useEffect(() => {
    const isDark = settings.theme === 'dark';
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.body.className = 'bg-slate-950 text-slate-100 antialiased selection:bg-emerald-500 selection:text-white overscroll-none touch-manipulation';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.className = 'bg-slate-100 text-slate-900 antialiased selection:bg-emerald-500 selection:text-white overscroll-none touch-manipulation';
    }
  }, [settings.theme]);

  const handleUpdateSettings = async (newSettings: AppSettings) => {
    setSettingsState(newSettings);
    await saveSettings(newSettings);
  };

  const handleCreateAlbum = async (newAlbum: Album) => {
    await saveAlbum(newAlbum);
    const updated = await getAlbums();
    setAlbums(updated);
    setActiveAlbum(newAlbum);
  };

  const handleUpdateAlbum = async (updatedAlbum: Album) => {
    setActiveAlbum(updatedAlbum);
    await saveAlbum(updatedAlbum);
    const updatedList = await getAlbums();
    setAlbums(updatedList);
  };

  const handleDeleteAlbum = async (albumId: string) => {
    triggerHaptic('heavy');
    if (confirm('¿Estás seguro de que deseas eliminar este álbum?')) {
      await deleteAlbum(albumId);
      if (activeAlbum?.id === albumId) {
        setActiveAlbum(null);
      }
      const updatedList = await getAlbums();
      setAlbums(updatedList);
    }
  };

  const handleLoadDemoAlbum = async () => {
    const demo = createDemoMundialAlbum();
    await saveAlbum(demo);
    const updated = await getAlbums();
    setAlbums(updated);
    setActiveAlbum(demo);
    setActiveTab('albums');
  };

  const handleDataRestored = async () => {
    const reloadedAlbums = await getAlbums();
    const reloadedSettings = await getSettings();
    setAlbums(reloadedAlbums);
    setSettingsState(reloadedSettings);
    setActiveAlbum(null);
  };

  // Determine App Title
  let topTitle = 'MI ÁLBUM';
  if (activeAlbum) {
    topTitle = activeAlbum.name;
  } else if (activeTab === 'stats') {
    topTitle = 'Estadísticas';
  } else if (activeTab === 'settings') {
    topTitle = 'Configuración';
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 text-center">
        <div className="space-y-3 animate-pulse">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 mx-auto" />
          <div className="text-sm font-bold text-slate-300">Cargando Mi Álbum...</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col ${settings.theme === 'light' ? 'bg-slate-100 text-slate-900' : 'bg-slate-950 text-slate-100'}`}>
      {/* Top App Bar */}
      <TopBar
        title={topTitle}
        subtitle={activeAlbum ? `${activeAlbum.year} • ${activeAlbum.publisher}` : undefined}
        showBack={activeAlbum !== null}
        onBack={() => {
          triggerHaptic('light');
          setActiveAlbum(null);
        }}
        isDarkMode={settings.theme === 'dark'}
        onToggleDarkMode={() => {
          handleUpdateSettings({
            ...settings,
            theme: settings.theme === 'dark' ? 'light' : 'dark',
          });
        }}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 pt-4">
        {/* VIEW 1: ALBUM DETAIL (When an album is opened) */}
        {activeAlbum ? (
          <AlbumDetailView
            album={activeAlbum}
            onUpdateAlbum={handleUpdateAlbum}
          />
        ) : (
          <>
            {/* VIEW 2: ALBUMS LIST TAB */}
            {activeTab === 'albums' && (
              <div className="space-y-5 pb-28">
                {/* Initial Header Card */}
                <div className="bg-gradient-to-br from-slate-900 via-slate-900/90 to-slate-950 rounded-3xl p-6 border border-slate-800 shadow-xl space-y-4 relative overflow-hidden">
                  <div className="absolute top-0 right-0 transform translate-x-6 -translate-y-6 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

                  <div className="relative z-10 space-y-1">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs border border-emerald-500/30">
                      <Layers className="w-3.5 h-3.5" />
                      <span>Coleccionable Digital</span>
                    </div>
                    <h1 className="text-2xl font-black tracking-tight text-white pt-1">
                      MI ÁLBUM
                    </h1>
                    <p className="text-xs text-slate-300 font-medium">
                      Organiza y controla tus álbumes de figuritas
                    </p>
                  </div>

                  {/* Botón "+ Crear álbum" */}
                  <div className="relative z-10 flex flex-col sm:flex-row gap-2.5 pt-2">
                    <button
                      onClick={() => {
                        triggerHaptic('medium');
                        setIsCreateModalOpen(true);
                      }}
                      className="flex-1 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 hover:from-emerald-400 hover:to-cyan-300 text-slate-950 font-black text-sm shadow-lg shadow-emerald-500/25 active:scale-98 transition-all flex items-center justify-center gap-2"
                    >
                      <Plus className="w-5 h-5 stroke-[3]" />
                      <span>+ Crear álbum</span>
                    </button>

                    {albums.length === 0 && (
                      <button
                        onClick={() => {
                          triggerHaptic('medium');
                          handleLoadDemoAlbum();
                        }}
                        className="py-3.5 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 flex items-center justify-center gap-2 active:scale-98 transition-all"
                      >
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        <span>Álbum de Prueba (Mundial)</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Existing Albums List */}
                {albums.length === 0 ? (
                  <div className="text-center py-12 px-4 rounded-3xl bg-slate-900/50 border border-dashed border-slate-800 space-y-3">
                    <BookOpen className="w-12 h-12 text-slate-600 mx-auto" />
                    <h3 className="text-base font-bold text-white">No tienes álbumes creados</h3>
                    <p className="text-xs text-slate-400 max-w-xs mx-auto">
                      Pulsa en "+ Crear álbum" para comenzar a coleccionar o prueba con nuestro ejemplo.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                      <h2 className="text-sm font-bold text-slate-300 tracking-wide uppercase">
                        Tus Álbumes ({albums.length})
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {albums.map((album) => (
                        <AlbumCard
                          key={album.id}
                          album={album}
                          onSelect={(alb) => setActiveAlbum(alb)}
                          onDelete={handleDeleteAlbum}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* VIEW 3: STATS TAB */}
            {activeTab === 'stats' && (
              <StatsView
                albums={albums}
                activeAlbumId={activeAlbum?.id}
                onSelectAlbum={(id) => {
                  const found = albums.find((a) => a.id === id);
                  if (found) setActiveAlbum(found);
                }}
              />
            )}

            {/* VIEW 4: SETTINGS TAB */}
            {activeTab === 'settings' && (
              <SettingsView
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                onLoadDemoAlbum={handleLoadDemoAlbum}
                onDataRestored={handleDataRestored}
              />
            )}
          </>
        )}
      </main>

      {/* Android Material Bottom Navigation Bar */}
      <BottomNav
        activeTab={activeTab}
        albumCount={albums.length}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setActiveAlbum(null); // Return to main view when changing bottom tab
        }}
      />

      {/* Create Album Modal */}
      <CreateAlbumModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreateAlbum={handleCreateAlbum}
      />
    </div>
  );
}
