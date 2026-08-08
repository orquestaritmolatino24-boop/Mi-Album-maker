/**
 * Compresses an image file (e.g. uploaded photo) to max width/height to save local storage space
 */
export function compressImageFile(file: File, maxWidth = 800, maxHeight = 800, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedDataUrl);
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Preset stylish gradient SVG album covers
 */
export const PRESET_ALBUM_COVERS = [
  {
    id: 'fútbol-emerald',
    name: 'Cancha Esmeralda',
    gradient: 'from-emerald-600 via-teal-700 to-slate-900',
    iconName: 'Trophy',
    badge: 'Fútbol'
  },
  {
    id: 'fuego-golden',
    name: 'Oro y Fuego',
    gradient: 'from-amber-500 via-orange-600 to-red-900',
    iconName: 'Flame',
    badge: 'Especial'
  },
  {
    id: 'cosmic-indigo',
    name: 'Cósmico Indigo',
    gradient: 'from-indigo-600 via-purple-700 to-slate-950',
    iconName: 'Sparkles',
    badge: 'Anime / Cine'
  },
  {
    id: 'retro-cyber',
    name: 'Cyberpunk Retro',
    gradient: 'from-pink-600 via-purple-800 to-cyan-900',
    iconName: 'Zap',
    badge: 'Cromos'
  },
  {
    id: 'ocean-blue',
    name: 'Azul Profundo',
    gradient: 'from-blue-600 via-cyan-700 to-slate-900',
    iconName: 'Globe',
    badge: 'Internacional'
  }
];
