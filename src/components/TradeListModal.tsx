import React, { useState } from 'react';
import { X, Copy, Share2, Check, MessageSquare } from 'lucide-react';
import { Album } from '../types';
import { triggerHaptic } from '../utils/haptics';

interface TradeListModalProps {
  isOpen: boolean;
  onClose: () => void;
  album: Album;
}

export const TradeListModal: React.FC<TradeListModalProps> = ({
  isOpen,
  onClose,
  album,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  // Generate missing and duplicate lists
  const missingStickers = album.stickers.filter((s) => s.quantity === 0);
  const duplicateStickers = album.stickers.filter((s) => s.quantity >= 2);

  const missingFormatted = missingStickers.map((s) => `#${s.number}`).join(', ');
  const duplicatesFormatted = duplicateStickers
    .map((s) => (s.quantity > 2 ? `#${s.number} (x${s.quantity - 1})` : `#${s.number}`))
    .join(', ');

  const fullText = `📖 *${album.name}* (${album.year})\n\n🟡 *MIS REPETIDAS PARA CAMBIAR (${duplicateStickers.length}):*\n${duplicatesFormatted || 'Ninguna repetida por ahora.'}\n\n🔴 *ME FALTAN (${missingStickers.length}):*\n${missingFormatted || '¡Álbum completado al 100%! 🎉'}\n\n_Gestionado con Mi Álbum App_`;

  const handleCopy = () => {
    triggerHaptic('success');
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsApp = () => {
    triggerHaptic('medium');
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(fullText)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
              <Share2 className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">Lista de Intercambio</h2>
          </div>
          <button
            onClick={() => {
              triggerHaptic('light');
              onClose();
            }}
            className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Preview */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Vista previa del texto para compartir
            </label>
            <textarea
              readOnly
              rows={10}
              value={fullText}
              className="w-full p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-slate-200 font-mono text-xs leading-relaxed focus:outline-none resize-none select-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={handleCopy}
              className={`py-3 px-4 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95 ${
                copied
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700'
              }`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4 text-emerald-400" />}
              <span>{copied ? '¡Copiado!' : 'Copiar Lista'}</span>
            </button>

            <button
              onClick={handleWhatsApp}
              className="py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 active:scale-95 transition-all"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Enviar por WhatsApp</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
