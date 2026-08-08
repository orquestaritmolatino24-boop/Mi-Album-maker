import React, { useState, useEffect } from 'react';
import { X, Upload, Trash2, Check, Tag, Image as ImageIcon } from 'lucide-react';
import { Sticker, Category } from '../types';
import { compressImageFile } from '../utils/imageUtils';
import { triggerHaptic } from '../utils/haptics';

interface AddEditStickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  stickerToEdit?: Sticker | null;
  categories: Category[];
  onSaveSticker: (sticker: Sticker) => void;
  onDeleteSticker?: (stickerId: string) => void;
}

export const AddEditStickerModal: React.FC<AddEditStickerModalProps> = ({
  isOpen,
  onClose,
  stickerToEdit,
  categories,
  onSaveSticker,
  onDeleteSticker,
}) => {
  const [number, setNumber] = useState('');
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [quantity, setQuantity] = useState(0);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (stickerToEdit) {
      setNumber(stickerToEdit.number);
      setName(stickerToEdit.name || '');
      setCategoryId(stickerToEdit.categoryId);
      setQuantity(stickerToEdit.quantity);
      setImageUrl(stickerToEdit.imageUrl || null);
      setNotes(stickerToEdit.notes || '');
    } else {
      setNumber('');
      setName('');
      setCategoryId(categories[0]?.id || '');
      setQuantity(0);
      setImageUrl(null);
      setNotes('');
    }
  }, [stickerToEdit, categories, isOpen]);

  if (!isOpen) return null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        triggerHaptic('light');
        const compressed = await compressImageFile(file, 600, 600, 0.8);
        setImageUrl(compressed);
      } catch {
        alert('Error al cargar la foto de la figurita.');
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!number.trim()) {
      alert('Por favor especifica el número de la figurita.');
      return;
    }

    triggerHaptic('success');

    const selectedCategory = categories.find((c) => c.id === categoryId);

    const updatedSticker: Sticker = {
      id: stickerToEdit ? stickerToEdit.id : `stk-custom-${Date.now()}`,
      number: number.trim(),
      name: name.trim() || undefined,
      categoryId: categoryId || categories[0]?.id || 'cat-default',
      categoryName: selectedCategory ? selectedCategory.name : categories[0]?.name,
      quantity: Math.max(0, quantity),
      imageUrl: imageUrl || undefined,
      notes: notes.trim() || undefined,
    };

    onSaveSticker(updatedSticker);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/60 sticky top-0 z-10">
          <h2 className="text-lg font-bold text-white tracking-tight">
            {stickerToEdit ? `Editar Figurita #${stickerToEdit.number}` : '+ Agregar Figurita'}
          </h2>
          <button
            onClick={() => {
              triggerHaptic('light');
              onClose();
            }}
            className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 active:scale-95 transition-all"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* Number & Name */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Número <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="25, A1"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700/80 text-white font-bold text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Nombre (Opcional)
              </label>
              <input
                type="text"
                placeholder="Ej: Lionel Messi, Escudo..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700/80 text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Categoría</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700/80 text-white text-sm focus:outline-none focus:border-emerald-500"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Quantity Controls */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Cantidad</label>
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950 border border-slate-800">
              <div className="text-xs">
                <span className="font-bold text-white text-base mr-2">{quantity}</span>
                <span className="text-slate-400">
                  {quantity === 0 ? '🔴 Me falta' : quantity === 1 ? '🟢 La tengo' : '🟡 Repetida'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setQuantity(Math.max(0, quantity - 1));
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 text-slate-200 font-bold hover:bg-slate-700 active:scale-95"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setQuantity(quantity + 1);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 font-bold hover:bg-emerald-500/30 active:scale-95"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Foto de la Figurita
            </label>
            <div className="flex items-center gap-3">
              <label className="flex-1 flex items-center justify-center gap-2 p-3 rounded-xl bg-slate-950 border border-dashed border-slate-700 hover:border-emerald-500 cursor-pointer text-xs font-medium text-slate-300">
                <Upload className="w-4 h-4 text-emerald-400" />
                <span>{imageUrl ? 'Cambiar foto' : 'Tomar o subir foto'}</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>

              {imageUrl && (
                <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-slate-700 shrink-0">
                  <img src={imageUrl} alt="preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImageUrl(null)}
                    className="absolute inset-0 bg-black/60 flex items-center justify-center text-rose-400"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Footer Submit & Delete */}
          <div className="pt-3 border-t border-slate-800 flex items-center gap-2">
            {stickerToEdit && onDeleteSticker && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('heavy');
                  if (confirm(`¿Eliminar la figurita #${stickerToEdit.number}?`)) {
                    onDeleteSticker(stickerToEdit.id);
                    onClose();
                  }
                }}
                className="p-3 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-all active:scale-95"
                title="Eliminar figurita"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}

            <button
              type="submit"
              className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-bold text-sm shadow-lg active:scale-98 transition-all flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>Guardar Figurita</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
