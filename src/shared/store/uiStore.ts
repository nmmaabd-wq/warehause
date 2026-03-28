import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Theme, Language } from '@shared/types';
import { format } from 'date-fns';

export interface GlobalDateRange {
  startDate: string;
  endDate: string;
  label?: string;
}

interface UIState {
  theme: Theme;
  language: Language;
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  globalSearchOpen: boolean;
  globalSearchQuery: string;
  globalDateRange: GlobalDateRange;

  setTheme: (theme: Theme) => void;
  setLanguage: (language: Language) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebarCollapsed: () => void;
  setGlobalSearchOpen: (open: boolean) => void;
  setGlobalSearchQuery: (query: string) => void;
  setGlobalDateRange: (range: GlobalDateRange) => void;
}

const today = format(new Date(), 'yyyy-MM-dd');
const defaultRange: GlobalDateRange = {
  startDate: format(new Date(new Date().getFullYear(), new Date().getMonth(), 1), 'yyyy-MM-dd'),
  endDate: today,
  label: 'Bu oy',
};

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      theme: 'dark',
      language: 'uz-latin',
      sidebarOpen: true,
      sidebarCollapsed: false,
      globalSearchOpen: false,
      globalSearchQuery: '',
      globalDateRange: defaultRange,

      setTheme: (theme) => {
        set({ theme });
        if (theme === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      },

      setLanguage: (language) => set({ language }),
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      toggleSidebarCollapsed: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setGlobalSearchOpen: (globalSearchOpen) => set({ globalSearchOpen }),
      setGlobalSearchQuery: (globalSearchQuery) => set({ globalSearchQuery }),
      setGlobalDateRange: (globalDateRange) => set({ globalDateRange }),
    }),
    {
      name: 'erp-ui',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        theme: state.theme,
        language: state.language,
        sidebarCollapsed: state.sidebarCollapsed,
        globalDateRange: state.globalDateRange,
      }),
    },
  ),
);
