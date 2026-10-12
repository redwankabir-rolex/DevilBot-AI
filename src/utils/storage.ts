/**
 * LocalStorage utilities with type safety and error handling
 */

export const StorageKeys = {
  MESSAGES: 'devilbot_messages',
  PROVIDER: 'devilbot_provider',
  MODEL: 'devilbot_model',
  APIKEY: 'devilbot_apikey',
  AUTO_RESPOND: 'devilbot_auto_respond',
  SCREEN_MONITORING: 'devilbot_screen_monitoring',
  NOTIFICATIONS: 'devilbot_notifications',
  DARK_MODE: 'devilbot_dark_mode',
  ICON_POS_X: 'devilbot_icon_pos_x',
  ICON_POS_Y: 'devilbot_icon_pos_y',
  CHAT_EXPANDED: 'devilbot_chat_expanded',
  LAST_PROVIDER_TEST: 'devilbot_last_provider_test',
} as const;

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    if (stored === null) return fallback;
    return JSON.parse(stored) as T;
  } catch (error) {
    console.error(`Failed to load ${key} from storage:`, error);
    return fallback;
  }
}

export function saveToStorage<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Failed to save ${key} to storage:`, error);
    return false;
  }
}

export function removeFromStorage(key: string): boolean {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Failed to remove ${key} from storage:`, error);
    return false;
  }
}

export function clearAllStorage(): boolean {
  try {
    Object.values(StorageKeys).forEach(key => {
      localStorage.removeItem(key);
    });
    return true;
  } catch (error) {
    console.error('Failed to clear all storage:', error);
    return false;
  }
}

export function getStorageSize(): string {
  try {
    let size = 0;
    for (const key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        size += localStorage.getItem(key)?.length ?? 0;
      }
    }
    return `${(size / 1024).toFixed(2)} KB`;
  } catch {
    return 'Unknown';
  }
}
