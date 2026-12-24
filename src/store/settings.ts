import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ThemePreference = 'light' | 'dark' | 'system';
/** Language shown first in code samples that have both versions. */
export type CodeLanguage = 'node' | 'python';

interface SettingsState {
  theme: ThemePreference;
  captions: boolean;
  codeLanguage: CodeLanguage;
  setTheme: (theme: ThemePreference) => void;
  setCaptions: (on: boolean) => void;
  setCodeLanguage: (language: CodeLanguage) => void;
}

/** Read by the inline script in index.html before React loads, to avoid a flash of the wrong theme. */
export const SETTINGS_STORAGE_KEY = 'sda-settings';

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'system',
      captions: true,
      codeLanguage: 'node',
      setTheme: (theme) => set({ theme }),
      setCaptions: (captions) => set({ captions }),
      setCodeLanguage: (codeLanguage) => set({ codeLanguage }),
    }),
    { name: SETTINGS_STORAGE_KEY, version: 1, storage: createJSONStorage(() => localStorage) },
  ),
);

export function resolveTheme(theme: ThemePreference, systemPrefersDark: boolean): 'light' | 'dark' {
  return theme === 'system' ? (systemPrefersDark ? 'dark' : 'light') : theme;
}
