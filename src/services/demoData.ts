import { Album, Category, Sticker } from '../types';

export function createDemoMundialAlbum(): Album {
  const categories: Category[] = [
    { id: 'cat-normal', name: 'Normales', color: '#10b981' },
    { id: 'cat-escudo', name: 'Escudos (Cromadas)', color: '#3b82f6' },
    { id: 'cat-estrella', name: 'Especiales', color: '#f59e0b' },
    { id: 'cat-dorada', name: 'Doradas / Leyendas', color: '#eab308' },
  ];

  const totalStickers = 100;
  const stickers: Sticker[] = [];

  // Generate 100 stickers with varied sample quantities
  for (let i = 1; i <= totalStickers; i++) {
    let catId = 'cat-normal';
    if (i <= 10) catId = 'cat-escudo';
    else if (i % 8 === 0) catId = 'cat-dorada';
    else if (i % 5 === 0) catId = 'cat-estrella';

    // Sample initial quantities to show 🟢, 🔴, 🟡
    let qty = 0;
    if (i % 3 === 0) qty = 1;      // Owned
    else if (i % 7 === 0) qty = 2; // Duplicate
    else if (i % 13 === 0) qty = 3;// Multiple duplicates

    let name = `Figurita #${i}`;
    if (i === 10) name = 'Escudo Selección Argentina';
    if (i === 1) name = 'Trofeo Oficial FIFA';
    if (i === 25) name = 'Lionel Messi (Especial)';
    if (i === 50) name = 'Kylian Mbappé (Especial)';
    if (i === 75) name = 'Vinícius Jr. (Especial)';

    stickers.push({
      id: `demo-stk-${i}`,
      number: i.toString(),
      name,
      categoryId: catId,
      categoryName: categories.find((c) => c.id === catId)?.name,
      quantity: qty,
    });
  }

  return {
    id: `album-demo-${Date.now()}`,
    name: 'Mundial 2026 - Edición Especial',
    year: 2026,
    publisher: 'Colecciones Panini',
    description: 'Álbum oficial de la Copa Mundial 2026. Colección de 100 figuritas con cromos y estrellas.',
    coverImage: 'from-emerald-600 via-teal-700 to-slate-900',
    totalStickers,
    categories,
    stickers,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}
