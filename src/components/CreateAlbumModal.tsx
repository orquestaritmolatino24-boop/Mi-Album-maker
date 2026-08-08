import React, { useState } from 'react';
import { X, Upload, Plus, Trash2, Check, Layers, Image as ImageIcon, Sparkles } from 'lucide-react';
import { Album, Category, Sticker } from '../types';
import { compressImageFile, PRESET_ALBUM_COVERS } from '../utils/imageUtils';
import { triggerHaptic } from '../utils/haptics';

interface CreateAlbumModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateAlbum: (newAlbum: Album) => void;
}

const DEFAULT_CATEGORIES = [
  'Normales',
  'Especiales',
  'Cromadas',
  'Troqueladas',
  'Holográficas',
  'Doradas',
  'Plateadas',
];

export const CreateAlbumModal: React.FC<CreateAlbumModalProps> = ({
  isOpen,
  onClose,
  onCreateAlbum,
}) => {
  const [name, setName] = useState('');
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [publisher, setPublisher] = useState('');
  const [description, setDescription] = useState('');
  const [totalCount, setTotalCount] = useState<number>(100);
  
  // Cover selection state
  const [selectedPresetCover, setSelectedPresetCover] = useState(PRESET_ALBUM_COVERS[0].gradient);
  const [uploadedCover, setUploadedCover] = useState<string | null>(null);

  // Categories state
  const [categories, setCategories] = useState<string[]>(['Normales', 'Especiales', 'Cromadas']);
  const [newCategoryName, setNewCategoryName] = useState('');

  // Numbering pattern state
  const [numberingType, setNumberingType] = useState<'sequential' | 'prefixed'>('sequential');
  const [sectionPrefixes, setSectionPrefixes] = useState('A:20, B:20, C:20, D:20, E:20'); // For prefixed style

  if (!isOpen) return null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        triggerHaptic('light');
        const compressed = await compressImageFile(file, 800, 800, 0.85);
        setUploadedCover(compressed);
      } catch (err) {
        alert('Error al cargar la imagen de portada.');
      }
    }
  };

  const handleAddCategory = () => {
    if (newCategoryName.trim()) {
      triggerHaptic('light');
      if (!categories.includes(newCategoryName.trim())) {
        setCategories([...categories, newCategoryName.trim()]);
      }
      setNewCategoryName('');
    }
  };

  const handleRemoveCategory = (catToRemove: string) => {
    if (categories.length <= 1) {
      alert('Debe haber al menos una categoría.');
      return;
    }
    triggerHaptic('light');
    setCategories(categories.filter((c) => c !== catToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Por favor introduce el nombre del álbum.');
      return;
    }

    triggerHaptic('success');

    // Create Category objects
    const catObjects: Category[] = categories.map((catName, idx) => ({
      id: `cat-${idx}-${Date.now()}`,
      name: catName,
      color: ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6', '#eab308'][idx % 6],
    }));

    const mainCatId = catObjects[0].id;
    const stickers: Sticker[] = [];

    if (numberingType === 'sequential') {
      const count = Math.max(1, totalCount);
      for (let i = 1; i <= count; i++) {
        stickers.push({
          id: `stk-${i}-${Date.now()}`,
          number: i.toString(),
          categoryId: mainCatId,
          categoryName: catObjects[0].name,
          quantity: 0,
        });
      }
    } else {
      // Prefixed sections parsing e.g. "A:20, B:20, C:20"
      const sections = sectionPrefixes.split(',').map((s) => s.trim());
      let idCounter = 1;

      for (const sec of sections) {
        const [prefix, numStr] = sec.split(':').map((x) => x.trim());
        const max = parseInt(numStr, 10) || 10;
        const cleanPrefix = prefix || 'A';

        for (let i = 1; i <= max; i++) {
          stickers.push({
            id: `stk-${idCounter++}-${Date.now()}`,
            number: `${cleanPrefix}${i}`,
            categoryId: mainCatId,
            categoryName: catObjects[0].name,
            quantity: 0,
          });
        }
      }
    }

    const finalAlbum: Album = {
      id: `album-${Date.now()}`,
      name: name.trim(),
      year: year || new Date().getFullYear(),
      publisher: publisher.trim() || 'Colección Personal',
      description: description.trim(),
      coverImage: uploadedCover || selectedPresetCover,
      totalStickers: stickers.length,
      categories: catObjects,
      stickers,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onCreateAlbum(finalAlbum);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/60 sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
              <Layers className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">Crear Nuevo Álbum</h2>
          </div>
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

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-5 overflow-y-auto flex-1">
          {/* Nombre y Año */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Nombre del Álbum <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Ej: Mundial 2026, Liga Local, Dragon Ball..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Año</label>
                <input
                  type="number"
                  value={year}
                  onChange={(e) => setYear(parseInt(e.target.value, 10) || new Date().getFullYear())}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700/80 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Editorial / Marca</label>
                <input
                  type="text"
                  placeholder="Ej: Panini, Topps, 365"
                  value={publisher}
                  onChange={(e) => setPublisher(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700/80 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Descripción Opcional</label>
              <textarea
                rows={2}
                placeholder="Notas o detalles sobre el álbum..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-white text-sm focus:outline-none focus:border-emerald-500 resize-none"
              />
            </div>
          </div>

          {/* Portada selector */}
          <div className="space-y-2.5 pt-2 border-t border-slate-800">
            <label className="block text-xs font-semibold text-slate-300">
              Imagen de Portada
            </label>

            {/* Custom image upload button */}
            <div className="flex items-center gap-3">
              <label className="flex-1 flex items-center justify-center gap-2 p-3 rounded-xl bg-slate-950 border border-dashed border-slate-700 hover:border-emerald-500/80 cursor-pointer text-xs font-medium text-slate-300 hover:text-white transition-all">
                <Upload className="w-4 h-4 text-emerald-400" />
                <span>{uploadedCover ? 'Cambiar foto subida' : 'Subir foto desde teléfono'}</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>

              {uploadedCover && (
                <button
                  type="button"
                  onClick={() => setUploadedCover(null)}
                  className="px-3 py-3 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-xs font-semibold"
                >
                  Quitar
                </button>
              )}
            </div>

            {/* Preset Gradients fallback if no uploaded cover */}
            {!uploadedCover && (
              <div className="grid grid-cols-5 gap-2 pt-1">
                {PRESET_ALBUM_COVERS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic('light');
                      setSelectedPresetCover(preset.gradient);
                    }}
                    className={`h-12 rounded-xl bg-gradient-to-tr ${preset.gradient} relative overflow-hidden flex items-center justify-center transition-all ${
                      selectedPresetCover === preset.gradient ? 'ring-2 ring-emerald-400 scale-105 shadow-md' : 'opacity-70 hover:opacity-100'
                    }`}
                    title={preset.name}
                  >
                    {selectedPresetCover === preset.gradient && (
                      <Check className="w-5 h-5 text-white drop-shadow-md" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Numeración Settings */}
          <div className="space-y-3 pt-2 border-t border-slate-800">
            <label className="block text-xs font-semibold text-slate-300">
              Configuración de Numeración
            </label>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setNumberingType('sequential');
                }}
                className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all ${
                  numberingType === 'sequential'
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="font-bold mb-0.5">1, 2, 3, 4, 5...</div>
                <div className="text-[10px] text-slate-400 font-normal">Secuencial simple</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setNumberingType('prefixed');
                }}
                className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all ${
                  numberingType === 'prefixed'
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="font-bold mb-0.5">A1..A20, B1..B20...</div>
                <div className="text-[10px] text-slate-400 font-normal">Secciones por letras</div>
              </button>
            </div>

            {numberingType === 'sequential' ? (
              <div>
                <label className="block text-xs text-slate-400 mb-1">Total de figuritas</label>
                <input
                  type="number"
                  min={1}
                  max={2000}
                  value={totalCount}
                  onChange={(e) => setTotalCount(parseInt(e.target.value, 10) || 50)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700/80 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Prefijos y rangos (Formato: Letra:Cantidad)
                </label>
                <input
                  type="text"
                  placeholder="Ej: A:20, B:20, C:20, D:20"
                  value={sectionPrefixes}
                  onChange={(e) => setSectionPrefixes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700/80 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
                <p className="text-[10px] text-slate-500 mt-1">Generará A1..A20, B1..B20, etc.</p>
              </div>
            )}
          </div>

          {/* Categorías Settings */}
          <div className="space-y-2.5 pt-2 border-t border-slate-800">
            <label className="block text-xs font-semibold text-slate-300">
              Categorías del Álbum
            </label>

            {/* Existing Categories Chips */}
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <span
                  key={cat}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-700"
                >
                  <span>{cat}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCategory(cat)}
                    className="hover:text-rose-400"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>

            {/* Quick add suggestions */}
            <div className="flex flex-wrap gap-1 pt-1">
              <span className="text-[10px] text-slate-400 self-center mr-1">Sugerencias:</span>
              {DEFAULT_CATEGORIES.filter((c) => !categories.includes(c)).map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setCategories([...categories, sug]);
                  }}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-emerald-400 border border-slate-800 transition-all"
                >
                  + {sug}
                </button>
              ))}
            </div>

            {/* Custom Category Input */}
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                placeholder="Nueva categoría personalizada..."
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCategory();
                  }
                }}
                className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-white text-xs focus:outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={handleAddCategory}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 font-semibold text-xs transition-all"
              >
                Agregar
              </button>
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-4 border-t border-slate-800 sticky bottom-0 bg-slate-900 pb-2">
            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 active:scale-98 transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 fill-slate-950" />
              <span>Crear Álbum</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
