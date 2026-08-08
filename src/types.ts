export type StickerStatus = 'missing' | 'owned' | 'duplicate';

export interface Category {
  id: string;
  name: string;
  color?: string; // hex or tailwind color code
}

export interface Sticker {
  id: string;
  number: string;        // e.g. "1", "25", "A1", "CRA-1"
  name?: string;         // e.g. "Lionel Messi", "Logo FIFA"
  categoryId: string;    // ID of the category
  categoryName?: string;
  imageUrl?: string;     // base64 data URL or relative image
  quantity: number;      // 0 = missing (🔴), 1 = owned (🟢), >= 2 = duplicate (🟡)
  notes?: string;
}

export type NumberingPattern = 'sequential' | 'prefixed' | 'custom';

export interface Album {
  id: string;
  name: string;
  year: number;
  publisher: string;     // e.g. "Panini", "Topps", "365", "Futuver"
  description: string;
  coverImage: string;    // base64 or preset cover gradient/SVG
  totalStickers: number;
  categories: Category[];
  stickers: Sticker[];
  createdAt: string;
  updatedAt: string;
}

export type FilterStatus = 'all' | 'missing' | 'owned' | 'duplicates';

export type AppNavTab = 'albums' | 'stats' | 'settings';

export interface AlbumStats {
  total: number;
  owned: number;          // Unique stickers owned (quantity >= 1)
  missing: number;        // Unique stickers missing (quantity === 0)
  duplicates: number;     // Unique stickers that have duplicates (quantity >= 2)
  totalDuplicatesCount: number; // Total sum of extra copies (sum of quantity - 1 for owned >= 2)
  percentage: number;     // Progress percentage (0 - 100)
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  vibrateOnClick: boolean;
  compactGrid: boolean;
  showStickerNames: boolean;
}

export interface BackupData {
  version: string;
  timestamp: string;
  albums: Album[];
  settings?: AppSettings;
}
