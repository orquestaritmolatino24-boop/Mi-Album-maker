import React from 'react';
import { Plus, Minus, Edit2, Image as ImageIcon } from 'lucide-react';
import { Sticker } from '../types';
import { triggerHaptic } from '../utils/haptics';

interface StickerCardProps {
  sticker: Sticker;
  onIncrement: (stickerId: string) => void;
  onDecrement: (stickerId: string) => void;
  onEdit: (sticker: Sticker) => void;
  compact?: boolean;
}

export const StickerCard: React.FC<StickerCardProps> = ({
  sticker,
  onIncrement,
  onDecrement,
  onEdit,
  compact = false,
}) => {
  const qty = sticker.quantity;

  // Logic: 0 = Me falta (🔴), 1 = La tengo (🟢), 2+ = Repetida (🟡)
  let statusBadge = {
    label: 'Me falta',
    color: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
    dot: '🔴',
    cardBorder: 'border-slate-800 hover:border-slate-700',
    badgeBg: 'bg-rose-500/20 text-rose-300',
  };

  if (qty === 1) {
    statusBadge = {
      label: 'La tengo',
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
      dot: '🟢',
      cardBorder: 'border-emerald-500/40 bg-slate-800/90',
      badgeBg: 'bg-emerald-500/20 text-emerald-300',
    };
  } else if (qty >= 2) {
    statusBadge = {
      label: 'Repetida',
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
      dot: '🟡',
      cardBorder: 'border-amber-500/40 bg-slate-800/90',
      badgeBg: 'bg-amber-500/20 text-amber-300',
    };
  }

  const handlePlus = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic('light');
    onIncrement(sticker.id);
  };

  const handleMinus = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic('light');
    onDecrement(sticker.id);
  };

  const handleCardClick = () => {
    triggerHaptic('light');
    onEdit(sticker);
  };

  if (compact) {
    return (
      <div
        onClick={handleCardClick}
        className={`relative p-2.5 rounded-xl bg-slate-800/80 border ${statusBadge.cardBorder} flex flex-col justify-between transition-all duration-150 cursor-pointer active:scale-98`}
      >
        <div className="flex items-center justify-between gap-1 mb-1">
          <span className="font-extrabold text-sm text-white tracking-tight">
            #{sticker.number}
          </span>
          <span className="text-xs font-bold">{statusBadge.dot}</span>
        </div>

        {sticker.name && (
          <p className="text-[11px] text-slate-300 truncate mb-2 leading-tight">
            {sticker.name}
          </p>
        )}

        {/* Increment / Decrement Row */}
        <div className="flex items-center justify-between bg-slate-900/90 rounded-lg p-1 border border-slate-700/60 mt-auto">
          <button
            onClick={handleMinus}
            disabled={qty === 0}
            className="p-1.5 rounded-md text-slate-300 hover:text-white disabled:opacity-20 active:bg-slate-800 transition-all touch-manipulation"
            aria-label="Disminuir"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className={`text-xs font-bold px-1 ${qty > 1 ? 'text-amber-400' : qty === 1 ? 'text-emerald-400' : 'text-slate-400'}`}>
            {qty}
          </span>
          <button
            onClick={handlePlus}
            className="p-1.5 rounded-md text-emerald-400 hover:text-white active:bg-slate-800 transition-all touch-manipulation"
            aria-label="Aumentar"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={handleCardClick}
      className={`relative p-3.5 rounded-2xl bg-slate-800/90 border ${statusBadge.cardBorder} shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between group active:scale-[0.99]`}
    >
      {/* Top Header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-base font-extrabold text-white tracking-tight">
              Figurita #{sticker.number}
            </span>
            {sticker.categoryName && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-700/80 text-slate-300 border border-slate-600/50">
                {sticker.categoryName}
              </span>
            )}
          </div>
          {sticker.name && (
            <p className="text-xs font-medium text-slate-300 mt-0.5 line-clamp-1">
              {sticker.name}
            </p>
          )}
        </div>

        {/* Status Badge */}
        <div className={`px-2.5 py-1 rounded-full border text-[11px] font-bold flex items-center gap-1 shrink-0 ${statusBadge.color}`}>
          <span>{statusBadge.dot}</span>
          <span>{statusBadge.label}</span>
        </div>
      </div>

      {/* Optional Thumbnail Image */}
      {sticker.imageUrl && (
        <div className="my-2 h-24 w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-700/50 relative">
          <img
            src={sticker.imageUrl}
            alt={`Figurita #${sticker.number}`}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Footer Controls: Quantity & Buttons */}
      <div className="mt-2 pt-2.5 border-t border-slate-700/50 flex items-center justify-between gap-2">
        <div className="text-xs font-semibold text-slate-300">
          Tengo: <span className={`font-bold ${qty > 1 ? 'text-amber-400' : qty === 1 ? 'text-emerald-400' : 'text-slate-400'}`}>{qty}</span>
        </div>

        {/* Large touch targets: −  count  + */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center bg-slate-950/80 rounded-xl p-1 border border-slate-700/70 shadow-inner"
        >
          <button
            onClick={handleMinus}
            disabled={qty === 0}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-200 hover:text-white hover:bg-slate-800 active:bg-slate-700 disabled:opacity-20 transition-all active:scale-90 touch-manipulation"
            aria-label="Disminuir figurita"
          >
            <Minus className="w-4 h-4 font-bold" />
          </button>

          <span className="w-8 text-center text-sm font-extrabold text-white">
            {qty}
          </span>

          <button
            onClick={handlePlus}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-emerald-400 hover:text-white hover:bg-emerald-600/30 active:bg-emerald-600/50 transition-all active:scale-90 touch-manipulation"
            aria-label="Aumentar figurita"
          >
            <Plus className="w-4 h-4 font-bold" />
          </button>
        </div>
      </div>
    </div>
  );
};
