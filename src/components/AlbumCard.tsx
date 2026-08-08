import React from 'react';
import { Calendar, Building2, ChevronRight, MoreVertical, Trash2, Edit2, Trophy } from 'lucide-react';
import { Album } from '../types';
import { calculateAlbumStats } from '../services/storage';
import { triggerHaptic } from '../utils/haptics';

interface AlbumCardProps {
  album: Album;
  onSelect: (album: Album) => void;
  onEdit?: (album: Album) => void;
  onDelete?: (albumId: string) => void;
}

export const AlbumCard: React.FC<AlbumCardProps> = ({
  album,
  onSelect,
  onEdit,
  onDelete,
}) => {
  const [showMenu, setShowMenu] = React.useState(false);
  const stats = calculateAlbumStats(album);

  const handleCardClick = () => {
    triggerHaptic('medium');
    onSelect(album);
  };

  const isCustomImage = album.coverImage && (album.coverImage.startsWith('data:') || album.coverImage.startsWith('http'));

  return (
    <div className="relative group bg-slate-800/90 dark:bg-slate-900/90 rounded-2xl border border-slate-700/60 overflow-hidden shadow-lg hover:border-emerald-500/50 transition-all duration-200">
      {/* Cover Banner Header */}
      <div
        onClick={handleCardClick}
        className="cursor-pointer relative h-36 w-full overflow-hidden flex items-end p-4 bg-slate-950"
      >
        {isCustomImage ? (
          <img
            src={album.coverImage}
            alt={album.name}
            className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div
            className={`absolute inset-0 bg-gradient-to-tr ${
              album.coverImage || 'from-emerald-600 via-teal-700 to-slate-900'
            } opacity-90 group-hover:scale-105 transition-transform duration-500`}
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white/10 via-transparent to-black/40" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-md border border-white/10 text-xs font-semibold text-emerald-400">
            <Trophy className="w-3.5 h-3.5" />
            <span>{stats.percentage}%</span>
          </div>

          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                triggerHaptic('light');
                setShowMenu(!showMenu);
              }}
              className="p-1.5 rounded-full bg-slate-900/80 text-slate-300 hover:text-white backdrop-blur-md border border-white/10 hover:bg-slate-800 active:scale-95 transition-all"
              aria-label="Opciones de álbum"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {/* Popup Context Menu */}
            {showMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 mt-1 w-44 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl z-20 py-1 text-sm animate-in fade-in zoom-in-95 duration-100"
              >
                {onEdit && (
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onEdit(album);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-slate-200 hover:bg-slate-800 text-left"
                  >
                    <Edit2 className="w-4 h-4 text-emerald-400" />
                    Editar Álbum
                  </button>
                )}
                {onDelete && (
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onDelete(album.id);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-red-400 hover:bg-red-500/10 text-left"
                  >
                    <Trash2 className="w-4 h-4" />
                    Eliminar
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Title over cover bottom */}
        <div className="relative z-10 min-w-0 pr-6">
          <h3 className="text-lg font-bold text-white tracking-tight leading-snug truncate drop-shadow-md">
            {album.name}
          </h3>
          <div className="flex items-center gap-3 text-xs text-slate-300 mt-0.5">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-emerald-400" />
              {album.year}
            </span>
            {album.publisher && (
              <span className="flex items-center gap-1 truncate">
                <Building2 className="w-3 h-3 text-emerald-400" />
                {album.publisher}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Stats Body */}
      <div onClick={handleCardClick} className="p-4 cursor-pointer">
        {/* Progress Bar */}
        <div className="mb-3">
          <div className="flex justify-between items-center text-xs mb-1 font-medium">
            <span className="text-slate-400">Progreso total</span>
            <span className="text-emerald-400 font-bold">
              {stats.owned} / {stats.total} ({stats.percentage}%)
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-700/50">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
              style={{ width: `${stats.percentage}%` }}
            />
          </div>
        </div>

        {/* 🟢 Tengo | 🔴 Me faltan | 🟡 Repetidas Pills */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="p-2 rounded-xl bg-slate-900/80 border border-emerald-500/20">
            <div className="text-emerald-400 font-bold text-sm">🟢 {stats.owned}</div>
            <div className="text-[10px] text-slate-400 font-medium">Tengo</div>
          </div>
          <div className="p-2 rounded-xl bg-slate-900/80 border border-rose-500/20">
            <div className="text-rose-400 font-bold text-sm">🔴 {stats.missing}</div>
            <div className="text-[10px] text-slate-400 font-medium">Me faltan</div>
          </div>
          <div className="p-2 rounded-xl bg-slate-900/80 border border-amber-500/20">
            <div className="text-amber-400 font-bold text-sm">🟡 {stats.duplicates}</div>
            <div className="text-[10px] text-slate-400 font-medium">Repetidas</div>
          </div>
        </div>

        {/* Enter Album Button */}
        <div className="mt-3.5 pt-3 border-t border-slate-700/50 flex items-center justify-between text-xs font-semibold text-emerald-400 group-hover:text-emerald-300">
          <span>Abrir álbum</span>
          <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </div>
  );
};
