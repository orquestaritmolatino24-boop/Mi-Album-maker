import React, { useState } from 'react';
import { X, Plus, Sparkles, Check, Zap } from 'lucide-react';
import { Sticker } from '../types';
import { triggerHaptic } from '../utils/haptics';

interface BatchEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  stickers: Sticker[];
  onBatchAddNumbers: (numbersList: string[]) => void;
}

export const BatchEditModal: React.FC<BatchEditModalProps> = ({
  isOpen,
  onClose,
  stickers,
  onBatchAddNumbers,
}) => {
  const [inputText, setInputText] = useState('');
  const [processedSummary, setProcessedSummary] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleProcess = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    triggerHaptic('success');

    // Split input by spaces, commas, newlines, tabs
    const numbersList = inputText
      .split(/[\s,;\n]+/)
      .map((s) => s.trim().toUpperCase())
      .filter((s) => s.length > 0);

    if (numbersList.length === 0) return;

    onBatchAddNumbers(numbersList);
    setProcessedSummary(`¡Se agregaron ${numbersList.length} figuritas exitosamente!`);
    setInputText('');

    setTimeout(() => {
      setProcessedSummary(null);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Carga Rápida de Sobres</h2>
              <p className="text-xs text-slate-400">Ingresa los números separados por espacio o coma</p>
            </div>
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

        {/* Body */}
        <form onSubmit={handleProcess} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Pegar o escribir números obtenidos
            </label>
            <textarea
              rows={4}
              placeholder="Ejemplo: 5, 12, 12, 28, 45, 102, A1, B5"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="w-full px-3.5 py-3 rounded-2xl bg-slate-950 border border-slate-700/80 text-white font-mono text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 placeholder-slate-600 resize-none"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              💡 Si escribes un número repetido (ej. "12, 12"), se registrará automáticamente como repetida.
            </p>
          </div>

          {processedSummary && (
            <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
              <Check className="w-4 h-4" />
              <span>{processedSummary}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={!inputText.trim()}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-400 hover:from-amber-400 hover:to-orange-300 disabled:opacity-30 text-slate-950 font-bold text-sm shadow-lg active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Procesar e Incrementar Cantidades</span>
          </button>
        </form>
      </div>
    </div>
  );
};
