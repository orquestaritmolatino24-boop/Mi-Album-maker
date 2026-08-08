import React, { useState, useMemo, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Search, Plus, Filter, Zap, Share2, Grid, LayoutList, Trophy, ChevronRight } from 'lucide-react';
import { Album, Sticker, FilterStatus } from '../types';
import { calculateAlbumStats } from '../services/storage';
import { StickerCard } from './StickerCard';
import { AddEditStickerModal } from './AddEditStickerModal';
import { BatchEditModal } from './BatchEditModal';
import { TradeListModal } from './TradeListModal';
import { triggerHaptic } from '../utils/haptics';

interface AlbumDetailViewProps {
  album: Album;
  onUpdateAlbum: (updatedAlbum: Album) => void;
}

export const AlbumDetailView: React.FC<AlbumDetailViewProps> = ({
  album,
  onUpdateAlbum,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterStatus>('all');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | 'all'>('all');
  const [compactGrid, setCompactGrid] = useState(false);

  // Modals state
  const [isAddStickerOpen, setIsAddStickerOpen] = useState(false);
  const [stickerToEdit, setStickerToEdit] = useState<Sticker | null>(null);
  const [isBatchEditOpen, setIsBatchEditOpen] = useState(false);
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);

  const stats = calculateAlbumStats(album);

  // Check 100% completion celebration trigger
  useEffect(() => {
    if (stats.percentage === 100 && stats.total > 0) {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
      });
    }
  }, [stats.percentage, stats.total]);

  // Filtered Stickers Logic
  const filteredStickers = useMemo(() => {
    return album.stickers.filter((sticker) => {
      // Search filter (number, name, category)
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase().trim();
        const numMatch = sticker.number.toLowerCase().includes(query);
        const nameMatch = sticker.name?.toLowerCase().includes(query);
        const catMatch = sticker.categoryName?.toLowerCase().includes(query);
        if (!numMatch && !nameMatch && !catMatch) return false;
      }

      // Category filter
      if (selectedCategoryId !== 'all' && sticker.categoryId !== selectedCategoryId) {
        return false;
      }

      // Status filter
      if (activeFilter === 'missing') return sticker.quantity === 0;
      if (activeFilter === 'owned') return sticker.quantity >= 1;
      if (activeFilter === 'duplicates') return sticker.quantity >= 2;

      return true;
    });
  }, [album.stickers, searchTerm, selectedCategoryId, activeFilter]);

  // Handle Sticker quantity changes
  const handleIncrement = (stickerId: string) => {
    const updatedStickers = album.stickers.map((s) => {
      if (s.id === stickerId) {
        return { ...s, quantity: s.quantity + 1 };
      }
      return s;
    });
    onUpdateAlbum({ ...album, stickers: updatedStickers });
  };

  const handleDecrement = (stickerId: string) => {
    const updatedStickers = album.stickers.map((s) => {
      if (s.id === stickerId) {
        return { ...s, quantity: Math.max(0, s.quantity - 1) };
      }
      return s;
    });
    onUpdateAlbum({ ...album, stickers: updatedStickers });
  };

  const handleSaveSticker = (savedSticker: Sticker) => {
    const existingIdx = album.stickers.findIndex((s) => s.id === savedSticker.id);
    let updatedStickers = [...album.stickers];

    if (existingIdx >= 0) {
      updatedStickers[existingIdx] = savedSticker;
    } else {
      updatedStickers.push(savedSticker);
    }

    onUpdateAlbum({ ...album, stickers: updatedStickers });
  };

  const handleDeleteSticker = (stickerId: string) => {
    const updatedStickers = album.stickers.filter((s) => s.id !== stickerId);
    onUpdateAlbum({ ...album, stickers: updatedStickers });
  };

  const handleBatchAddNumbers = (numbersList: string[]) => {
    const stickerMap = new Map<string, Sticker>();
    album.stickers.forEach((s) => stickerMap.set(s.number.toUpperCase(), { ...s }));

    numbersList.forEach((num) => {
      const existing = stickerMap.get(num);
      if (existing) {
        existing.quantity += 1;
      } else {
        // Create new sticker if it didn't exist in range
        const newStk: Sticker = {
          id: `stk-batch-${Date.now()}-${Math.random()}`,
          number: num,
          categoryId: album.categories[0]?.id || 'cat-default',
          categoryName: album.categories[0]?.name,
          quantity: 1,
        };
        stickerMap.set(num, newStk);
      }
    });

    onUpdateAlbum({ ...album, stickers: Array.from(stickerMap.values()) });
  };

  return (
    <div className="pb-28 space-y-4">
      {/* Header Stats Card */}
      <div className="bg-slate-800/95 dark:bg-slate-900/95 rounded-3xl p-5 border border-slate-700/80 shadow-xl space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-extrabold text-white tracking-tight leading-tight">
              {album.name}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {album.year} • {album.publisher}
            </p>
          </div>

          <button
            onClick={() => {
              triggerHaptic('medium');
              setIsTradeModalOpen(true);
            }}
            className="px-3.5 py-2 rounded-2xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 hover:bg-indigo-500/30 font-bold text-xs flex items-center gap-1.5 active:scale-95 transition-all"
          >
            <Share2 className="w-4 h-4" />
            <span>Compartir</span>
          </button>
        </div>

        {/* Progress Bar & Percentage */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-baseline text-xs font-bold">
            <span className="text-slate-300">
              <strong className="text-white text-sm">{stats.owned}</strong> / {stats.total} figuritas
            </span>
            <span className="text-emerald-400 text-sm font-extrabold">
              {stats.percentage}% completado
            </span>
          </div>

          <div className="w-full h-3.5 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-700/60 shadow-inner">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 rounded-full transition-all duration-500"
              style={{ width: `${stats.percentage}%` }}
            />
          </div>
        </div>

        {/* 🟢 Tengo: 125 | 🔴 Me faltan: 175 | 🟡 Repetidas: 24 */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <button
            onClick={() => {
              triggerHaptic('light');
              setActiveFilter('owned');
            }}
            className={`p-2.5 rounded-2xl border text-xs transition-all ${
              activeFilter === 'owned'
                ? 'bg-emerald-500/20 border-emerald-500 ring-1 ring-emerald-500'
                : 'bg-slate-900/80 border-slate-700/60 hover:bg-slate-800'
            }`}
          >
            <div className="text-emerald-400 font-extrabold text-sm">🟢 {stats.owned}</div>
            <div className="text-[10px] text-slate-300 font-semibold mt-0.5">Tengo</div>
          </button>

          <button
            onClick={() => {
              triggerHaptic('light');
              setActiveFilter('missing');
            }}
            className={`p-2.5 rounded-2xl border text-xs transition-all ${
              activeFilter === 'missing'
                ? 'bg-rose-500/20 border-rose-500 ring-1 ring-rose-500'
                : 'bg-slate-900/80 border-slate-700/60 hover:bg-slate-800'
            }`}
          >
            <div className="text-rose-400 font-extrabold text-sm">🔴 {stats.missing}</div>
            <div className="text-[10px] text-slate-300 font-semibold mt-0.5">Me faltan</div>
          </button>

          <button
            onClick={() => {
              triggerHaptic('light');
              setActiveFilter('duplicates');
            }}
            className={`p-2.5 rounded-2xl border text-xs transition-all ${
              activeFilter === 'duplicates'
                ? 'bg-amber-500/20 border-amber-500 ring-1 ring-amber-500'
                : 'bg-slate-900/80 border-slate-700/60 hover:bg-slate-800'
            }`}
          >
            <div className="text-amber-400 font-extrabold text-sm">🟡 {stats.duplicates}</div>
            <div className="text-[10px] text-slate-300 font-semibold mt-0.5">Repetidas</div>
          </button>
        </div>
      </div>

      {/* Buscador & Quick View Controls */}
      <div className="sticky top-14 z-20 bg-slate-900/90 dark:bg-slate-950/90 backdrop-blur-md py-2 space-y-2">
        <div className="flex items-center gap-2">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por número, nombre o categoría..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-8 py-2.5 rounded-2xl bg-slate-800/90 border border-slate-700 text-white placeholder-slate-400 text-xs focus:outline-none focus:border-emerald-500 shadow-sm"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs font-bold"
              >
                ✕
              </button>
            )}
          </div>

          {/* Compact / Detailed Grid Toggle */}
          <button
            onClick={() => {
              triggerHaptic('light');
              setCompactGrid(!compactGrid);
            }}
            className="p-2.5 rounded-2xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-white active:scale-95 transition-all"
            title={compactGrid ? 'Vista de tarjetas grandes' : 'Vista compacta'}
          >
            {compactGrid ? <Grid className="w-4 h-4" /> : <LayoutList className="w-4 h-4" />}
          </button>

          {/* Quick Batch Entry Button */}
          <button
            onClick={() => {
              triggerHaptic('medium');
              setIsBatchEditOpen(true);
            }}
            className="px-3 py-2.5 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 text-xs font-bold flex items-center gap-1 active:scale-95 transition-all shrink-0"
            title="Carga Rápida de Sobres"
          >
            <Zap className="w-4 h-4" />
            <span className="hidden sm:inline">Carga Sobres</span>
          </button>
        </div>

        {/* Filter Buttons: Todas | Me faltan | Las tengo | Repetidas */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          <button
            onClick={() => {
              triggerHaptic('light');
              setActiveFilter('all');
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              activeFilter === 'all'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700/60'
            }`}
          >
            Todas ({album.stickers.length})
          </button>

          <button
            onClick={() => {
              triggerHaptic('light');
              setActiveFilter('missing');
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              activeFilter === 'missing'
                ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700/60'
            }`}
          >
            Me faltan ({stats.missing})
          </button>

          <button
            onClick={() => {
              triggerHaptic('light');
              setActiveFilter('owned');
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              activeFilter === 'owned'
                ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700/60'
            }`}
          >
            Las tengo ({stats.owned})
          </button>

          <button
            onClick={() => {
              triggerHaptic('light');
              setActiveFilter('duplicates');
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              activeFilter === 'duplicates'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700/60'
            }`}
          >
            Repetidas ({stats.duplicates})
          </button>
        </div>

        {/* Category Filter Chips */}
        {album.categories && album.categories.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
            <button
              onClick={() => {
                triggerHaptic('light');
                setSelectedCategoryId('all');
              }}
              className={`px-3 py-1 rounded-xl text-[11px] font-semibold whitespace-nowrap transition-all ${
                selectedCategoryId === 'all'
                  ? 'bg-slate-200 text-slate-950 font-bold'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              Todas las categorías
            </button>

            {album.categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  triggerHaptic('light');
                  setSelectedCategoryId(cat.id);
                }}
                className={`px-3 py-1 rounded-xl text-[11px] font-semibold whitespace-nowrap border transition-all ${
                  selectedCategoryId === cat.id
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Stickers Grid */}
      {filteredStickers.length === 0 ? (
        <div className="text-center py-12 px-4 rounded-3xl bg-slate-800/40 border border-dashed border-slate-700/60 my-6">
          <Filter className="w-10 h-10 text-slate-500 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white mb-1">No se encontraron figuritas</h3>
          <p className="text-xs text-slate-400 max-w-xs mx-auto">
            Intenta cambiar los filtros o realiza una búsqueda con otro término.
          </p>
        </div>
      ) : (
        <div
          className={`grid gap-3 ${
            compactGrid
              ? 'grid-cols-3 sm:grid-cols-4 md:grid-cols-6'
              : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'
          }`}
        >
          {filteredStickers.map((sticker) => (
            <StickerCard
              key={sticker.id}
              sticker={sticker}
              compact={compactGrid}
              onIncrement={handleIncrement}
              onDecrement={handleDecrement}
              onEdit={(s) => {
                setStickerToEdit(s);
                setIsAddStickerOpen(true);
              }}
            />
          ))}
        </div>
      )}

      {/* Floating Action Button (+ Agregar figurita) */}
      <div className="fixed bottom-20 right-4 z-30 flex flex-col items-end gap-2">
        <button
          onClick={() => {
            triggerHaptic('medium');
            setStickerToEdit(null);
            setIsAddStickerOpen(true);
          }}
          className="p-4 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-bold shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 border-2 border-slate-900"
          aria-label="Agregar figurita"
        >
          <Plus className="w-6 h-6 stroke-[3]" />
          <span className="hidden sm:inline text-xs font-extrabold pr-1">Agregar Figurita</span>
        </button>
      </div>

      {/* Modals */}
      <AddEditStickerModal
        isOpen={isAddStickerOpen}
        onClose={() => setIsAddStickerOpen(false)}
        stickerToEdit={stickerToEdit}
        categories={album.categories}
        onSaveSticker={handleSaveSticker}
        onDeleteSticker={handleDeleteSticker}
      />

      <BatchEditModal
        isOpen={isBatchEditOpen}
        onClose={() => setIsBatchEditOpen(false)}
        stickers={album.stickers}
        onBatchAddNumbers={handleBatchAddNumbers}
      />

      <TradeListModal
        isOpen={isTradeModalOpen}
        onClose={() => setIsTradeModalOpen(false)}
        album={album}
      />
    </div>
  );
};
