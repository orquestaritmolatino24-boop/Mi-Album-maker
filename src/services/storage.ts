import { Album, AppSettings, AlbumStats, BackupData } from '../types';

const DB_NAME = 'MiAlbumDB';
const DB_VERSION = 1;
const ALBUMS_STORE = 'albums';
const SETTINGS_STORE = 'settings';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  vibrateOnClick: true,
  compactGrid: false,
  showStickerNames: true,
};

// IndexedDB Helper
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this browser'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(ALBUMS_STORE)) {
        db.createObjectStore(ALBUMS_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(SETTINGS_STORE)) {
        db.createObjectStore(SETTINGS_STORE, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// LocalStorage fallback key
const LOCAL_STORAGE_KEY_ALBUMS = 'mi_album_albums_backup_v1';
const LOCAL_STORAGE_KEY_SETTINGS = 'mi_album_settings_v1';

export async function getAlbums(): Promise<Album[]> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(ALBUMS_STORE, 'readonly');
      const store = tx.objectStore(ALBUMS_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const albums = req.result as Album[];
        // Also sync to localStorage as secondary backup
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY_ALBUMS, JSON.stringify(albums));
        } catch { /* storage quota ignore */ }
        resolve(albums || []);
      };
      req.onerror = () => {
        resolve(getAlbumsFromLocalStorage());
      };
    });
  } catch {
    return getAlbumsFromLocalStorage();
  }
}

function getAlbumsFromLocalStorage(): Album[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY_ALBUMS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveAlbum(album: Album): Promise<void> {
  const updatedAlbum = {
    ...album,
    updatedAt: new Date().toISOString(),
  };

  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(ALBUMS_STORE, 'readwrite');
      const store = tx.objectStore(ALBUMS_STORE);
      const req = store.put(updatedAlbum);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Fallback to localStorage
    const current = getAlbumsFromLocalStorage();
    const idx = current.findIndex((a) => a.id === album.id);
    if (idx >= 0) current[idx] = updatedAlbum;
    else current.push(updatedAlbum);
    localStorage.setItem(LOCAL_STORAGE_KEY_ALBUMS, JSON.stringify(current));
  }
}

export async function deleteAlbum(albumId: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(ALBUMS_STORE, 'readwrite');
      const store = tx.objectStore(ALBUMS_STORE);
      const req = store.delete(albumId);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    const current = getAlbumsFromLocalStorage();
    const filtered = current.filter((a) => a.id !== albumId);
    localStorage.setItem(LOCAL_STORAGE_KEY_ALBUMS, JSON.stringify(filtered));
  }
}

export async function getSettings(): Promise<AppSettings> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(SETTINGS_STORE, 'readonly');
      const store = tx.objectStore(SETTINGS_STORE);
      const req = store.get('app_settings');
      req.onsuccess = () => {
        resolve(req.result ? req.result.data : getSettingsFromLocalStorage());
      };
      req.onerror = () => resolve(getSettingsFromLocalStorage());
    });
  } catch {
    return getSettingsFromLocalStorage();
  }
}

function getSettingsFromLocalStorage(): AppSettings {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY_SETTINGS);
    return raw ? JSON.parse(raw) : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(SETTINGS_STORE, 'readwrite');
      const store = tx.objectStore(SETTINGS_STORE);
      store.put({ id: 'app_settings', data: settings });
      tx.oncomplete = () => resolve();
    });
  } catch {
    localStorage.setItem(LOCAL_STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  }
}

export async function exportBackup(): Promise<string> {
  const albums = await getAlbums();
  const settings = await getSettings();
  const backup: BackupData = {
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    albums,
    settings,
  };
  return JSON.stringify(backup, null, 2);
}

export async function importBackup(jsonString: string): Promise<{ success: boolean; count: number; message: string }> {
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed || !Array.isArray(parsed.albums)) {
      return { success: false, count: 0, message: 'El archivo JSON no tiene un formato válido de Mi Álbum.' };
    }

    const albumsToImport: Album[] = parsed.albums;
    for (const album of albumsToImport) {
      await saveAlbum(album);
    }

    if (parsed.settings) {
      await saveSettings(parsed.settings);
    }

    return {
      success: true,
      count: albumsToImport.length,
      message: `Se importaron exitosamente ${albumsToImport.length} álbum(es).`,
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Error desconocido al procesar JSON.';
    return { success: false, count: 0, message: `Error al leer el archivo: ${errorMsg}` };
  }
}

export async function clearAllData(): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction([ALBUMS_STORE, SETTINGS_STORE], 'readwrite');
    tx.objectStore(ALBUMS_STORE).clear();
    tx.objectStore(SETTINGS_STORE).clear();
  } catch {
    localStorage.removeItem(LOCAL_STORAGE_KEY_ALBUMS);
    localStorage.removeItem(LOCAL_STORAGE_KEY_SETTINGS);
  }
}

export function calculateAlbumStats(album: Album): AlbumStats {
  const total = album.totalStickers || album.stickers.length;
  let owned = 0;
  let duplicates = 0;
  let totalDuplicatesCount = 0;

  for (const s of album.stickers) {
    if (s.quantity >= 1) {
      owned++;
    }
    if (s.quantity >= 2) {
      duplicates++;
      totalDuplicatesCount += s.quantity - 1;
    }
  }

  const missing = Math.max(0, total - owned);
  const percentage = total > 0 ? Number(((owned / total) * 100).toFixed(1)) : 0;

  return {
    total,
    owned,
    missing,
    duplicates,
    totalDuplicatesCount,
    percentage,
  };
}
