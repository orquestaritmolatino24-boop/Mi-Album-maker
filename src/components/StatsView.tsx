import React, { useState } from 'react';
import { BarChart3, Trophy, PieChart, Layers, CheckCircle2, AlertCircle, RefreshCw, Share2 } from 'lucide-react';
import { Album } from '../types';
import { calculateAlbumStats } from '../services/storage';
import { TradeListModal } from './TradeListModal';
import { triggerHaptic } from '../utils/haptics';

interface StatsViewProps {
  albums: Album[];
  activeAlbumId?: string | null;
  onSelectAlbum: (albumId: string) => void;
}

export const StatsView: React.FC<StatsViewProps> = ({
  albums,
  activeAlbumId,
  onSelectAlbum,
}) => {
  const [selectedAlbumId, setSelectedAlbumId] = useState<string>(
    activeAlbumId || (albums[0]?.id || '')
  );
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);

  const selectedAlbum = albums.find((a) => a.id === selectedAlbumId) || albums[0];

  if (!selectedAlbum) {
    return (
      <div className="text-center py-16 px-4 space-y-3">
        <BarChart3 className="w-12 h-12 text-slate-500 mx-auto" />
        <h3 className="text-lg font-bold text-white">Sin estadísticas disponibles</h3>
        <p className="text-xs text-slate-400 max-w-xs mx-auto">
          Crea un álbum de figuritas primero para poder consultar las estadísticas.
        </p>
      </div>
    );
  }

  const stats = calculateAlbumStats(selectedAlbum);

  // Calculate category stats breakdown
  const categoryBreakdown = selectedAlbum.categories.map((cat) => {
    const catStickers = selectedAlbum.stickers.filter((s) => s.categoryId === cat.id);
    const catTotal = catStickers.length;
    const catOwned = catStickers.filter((s) => s.quantity >= 1).length;
    const catPct = catTotal > 0 ? Math.round((catOwned / catTotal) * 100) : 0;

    return {
      category: cat,
      total: catTotal,
      owned: catOwned,
      percentage: catPct,
    };
  });

  return (
    <div className="pb-28 space-y-5 animate-in fade-in duration-200">
      {/* Header & Album Selector */}
      <div className="bg-slate-800/90 dark:bg-slate-900/90 rounded-3xl p-5 border border-slate-700/80 shadow-xl space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Estadísticas</h2>
              <p className="text-xs text-slate-400">Avance y control de colección</p>
            </div>
          </div>

          {albums.length > 1 && (
            <select
              value={selectedAlbumId}
              onChange={(e) => {
                triggerHaptic('light');
                setSelectedAlbumId(e.target.value);
                onSelectAlbum(e.target.value);
              }}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-semibold focus:outline-none focus:border-amber-500"
            >
              {albums.map((alb) => (
                <option key={alb.id} value={alb.id}>
                  {alb.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Big Progress Gauge Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-slate-800 text-center space-y-2 relative overflow-hidden">
          <div className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 tracking-tight">
            {stats.percentage}%
          </div>
          <div className="text-xs font-bold text-slate-300">
            {stats.owned} de {stats.total} figuritas conseguidas
          </div>

          {/* Large Progress Bar */}
          <div className="w-full h-4 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 rounded-full transition-all duration-700"
              style={{ width: `${stats.percentage}%` }}
            />
          </div>
        </div>

        {/* Core Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800">
            <div className="text-xs font-semibold text-slate-400 mb-1">Total Álbum</div>
            <div className="text-lg font-extrabold text-white">{stats.total}</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-emerald-500/30">
            <div className="text-xs font-semibold text-emerald-400 mb-1">🟢 Tengo</div>
            <div className="text-lg font-extrabold text-emerald-400">{stats.owned}</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-rose-500/30">
            <div className="text-xs font-semibold text-rose-400 mb-1">🔴 Me Faltan</div>
            <div className="text-lg font-extrabold text-rose-400">{stats.missing}</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-amber-500/30">
            <div className="text-xs font-semibold text-amber-400 mb-1">🟡 Repetidas</div>
            <div className="text-lg font-extrabold text-amber-400">
              {stats.duplicates} <span className="text-xs font-normal text-slate-400">({stats.totalDuplicatesCount} extra)</span>
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            triggerHaptic('medium');
            setIsTradeModalOpen(true);
          }}
          className="w-full py-3 rounded-2xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/40 text-indigo-300 font-bold text-xs flex items-center justify-center gap-2 active:scale-98 transition-all"
        >
          <Share2 className="w-4 h-4" />
          <span>Generar Lista de Repetidas e Intercambio</span>
        </button>
      </div>

      {/* Category Breakdown Progress */}
      {categoryBreakdown.length > 0 && (
        <div className="bg-slate-800/90 dark:bg-slate-900/90 rounded-3xl p-5 border border-slate-700/80 shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold text-white">Avance por Categoría</h3>
          </div>

          <div className="space-y-3">
            {categoryBreakdown.map((item) => (
              <div key={item.category.id} className="space-y-1">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span className="text-slate-200">{item.category.name}</span>
                  <span className="text-slate-400">
                    {item.owned} / {item.total} ({item.percentage}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Trade Modal */}
      <TradeListModal
        isOpen={isTradeModalOpen}
        onClose={() => setIsTradeModalOpen(false)}
        album={selectedAlbum}
      />
    </div>
  );
};
