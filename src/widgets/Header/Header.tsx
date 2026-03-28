import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';
import {
  Menu, Search, Bell, Sun, Moon,
  Globe, LogOut, User, ChevronDown, Calendar, X,
} from 'lucide-react';
import { format, subDays, startOfMonth, endOfMonth, startOfWeek, endOfWeek, subMonths } from 'date-fns';
import { useUIStore, GlobalDateRange } from '@shared/store/uiStore';
import { useAuthStore } from '@shared/store/authStore';
import type { Language } from '@shared/types';
import i18n from '@shared/i18n';

const LANGUAGES: { value: Language; label: string; flag: string }[] = [
  { value: 'uz-latin',   label: "O'zbek",  flag: '🇺🇿' },
  { value: 'uz-cyrillic', label: 'Ўзбек', flag: '🇺🇿' },
  { value: 'ru',          label: 'Русский', flag: '🇷🇺' },
];

const DATE_PRESETS = [
  {
    label: 'Bugun',
    get: () => ({ startDate: format(new Date(), 'yyyy-MM-dd'), endDate: format(new Date(), 'yyyy-MM-dd') }),
  },
  {
    label: 'Kecha',
    get: () => { const d = subDays(new Date(), 1); return { startDate: format(d, 'yyyy-MM-dd'), endDate: format(d, 'yyyy-MM-dd') }; },
  },
  {
    label: 'Bu hafta',
    get: () => ({
      startDate: format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd'),
      endDate:   format(endOfWeek(new Date(),   { weekStartsOn: 1 }), 'yyyy-MM-dd'),
    }),
  },
  {
    label: 'Bu oy',
    get: () => ({ startDate: format(startOfMonth(new Date()), 'yyyy-MM-dd'), endDate: format(endOfMonth(new Date()), 'yyyy-MM-dd') }),
  },
  {
    label: "O'tgan 7 kun",
    get: () => ({ startDate: format(subDays(new Date(), 6), 'yyyy-MM-dd'), endDate: format(new Date(), 'yyyy-MM-dd') }),
  },
  {
    label: "O'tgan 30 kun",
    get: () => ({ startDate: format(subDays(new Date(), 29), 'yyyy-MM-dd'), endDate: format(new Date(), 'yyyy-MM-dd') }),
  },
  {
    label: "O'tgan oy",
    get: () => ({ startDate: format(startOfMonth(subMonths(new Date(), 1)), 'yyyy-MM-dd'), endDate: format(endOfMonth(subMonths(new Date(), 1)), 'yyyy-MM-dd') }),
  },
];

function DateRangeDropdown({
  value,
  onChange,
}: {
  value: GlobalDateRange;
  onChange: (r: GlobalDateRange) => void;
}) {
  const [open, setOpen] = useState(false);
  const [customStart, setCustomStart] = useState(value.startDate);
  const [customEnd, setCustomEnd]     = useState(value.endDate);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const applyPreset = (preset: (typeof DATE_PRESETS)[0]) => {
    const range = { ...preset.get(), label: preset.label };
    onChange(range);
    setCustomStart(range.startDate);
    setCustomEnd(range.endDate);
    setOpen(false);
  };

  const applyCustom = () => {
    if (customStart && customEnd && customStart <= customEnd) {
      onChange({ startDate: customStart, endDate: customEnd });
      setOpen(false);
    }
  };

  const displayLabel = value.label
    ? value.label
    : `${value.startDate.slice(5).replace('-', '.')} – ${value.endDate.slice(5).replace('-', '.')}`;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={clsx(
          'flex items-center gap-2 h-9 px-3 rounded-xl border text-sm font-medium transition-all',
          'theme-bg-input border-[var(--border)] hover:border-[var(--border-hover)] theme-text-secondary hover:theme-text',
          open && 'border-brand-500 ring-2 ring-brand-500/20',
        )}
      >
        <Calendar size={14} className="text-brand-400 shrink-0" />
        <span className="hidden sm:inline whitespace-nowrap">{displayLabel}</span>
        <ChevronDown size={13} className={clsx('transition-transform shrink-0', open && 'rotate-180')} />
      </button>

      {open && (
        <div className={clsx(
          'absolute top-full mt-2 z-50 theme-bg-card border border-[var(--border)] rounded-2xl shadow-modal',
          'left-0 w-[320px]',
        )}>
          {/* Presets */}
          <div className="p-2 border-b border-[var(--border)]">
            <p className="px-2 py-1 text-xs font-semibold theme-text-muted uppercase tracking-wider mb-1">Tezkor tanlov</p>
            <div className="grid grid-cols-2 gap-1">
              {DATE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => applyPreset(preset)}
                  className={clsx(
                    'text-left px-3 py-2 rounded-xl text-sm transition-colors',
                    value.label === preset.label
                      ? 'bg-brand-600/15 text-brand-400 font-medium'
                      : 'theme-text-secondary hover:theme-text hover:theme-bg-muted',
                  )}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Custom range */}
          <div className="p-3 space-y-3">
            <p className="text-xs font-semibold theme-text-muted uppercase tracking-wider">Maxsus davr</p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-xs theme-text-muted mb-1">Dan</p>
                <input
                  type="date"
                  value={customStart}
                  max={customEnd}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl text-sm theme-bg-input border border-[var(--border)] hover:border-[var(--border-hover)] theme-text focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
                />
              </div>
              <div>
                <p className="text-xs theme-text-muted mb-1">Gacha</p>
                <input
                  type="date"
                  value={customEnd}
                  min={customStart}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl text-sm theme-bg-input border border-[var(--border)] hover:border-[var(--border-hover)] theme-text focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
                />
              </div>
            </div>
            <button
              onClick={applyCustom}
              disabled={!customStart || !customEnd || customStart > customEnd}
              className="w-full h-9 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium disabled:opacity-40 transition-colors"
            >
              Qo'llash
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function Header() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    theme, setTheme,
    toggleSidebar, sidebarCollapsed,
    language, setLanguage,
    setGlobalSearchOpen,
    globalDateRange, setGlobalDateRange,
  } = useUIStore();
  const { user, logout } = useAuthStore();

  const [langOpen,     setLangOpen]     = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen,    setNotifOpen]    = useState(false);

  const closeAll = () => { setLangOpen(false); setUserMenuOpen(false); setNotifOpen(false); };

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
    setLangOpen(false);
  };

  const handleThemeToggle = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleLogout = () => { logout(); navigate('/login'); };
  const currentLang = LANGUAGES.find((l) => l.value === language) || LANGUAGES[0];

  return (
    <header
      className={clsx(
        'fixed top-0 right-0 z-30 h-16 border-b border-[var(--border)]',
        'theme-bg-card backdrop-blur-md',
        'flex items-center gap-2 px-4',
        'transition-all duration-300',
        sidebarCollapsed ? 'lg:left-[70px]' : 'lg:left-[240px]',
        'left-0',
      )}
    >
      {/* Mobile menu */}
      <button onClick={toggleSidebar} className="lg:hidden p-2 rounded-xl theme-text-muted hover:theme-text hover:theme-bg-muted transition-colors">
        <Menu size={20} />
      </button>

      {/* ─── Global Date Range Picker ─────────── */}
      <DateRangeDropdown value={globalDateRange} onChange={setGlobalDateRange} />

      <div className="flex-1" />

      {/* Search */}
      <button
        onClick={() => setGlobalSearchOpen(true)}
        className="hidden md:flex items-center gap-2 h-9 px-3 theme-bg-input border border-[var(--border)] rounded-xl text-sm theme-text-muted hover:theme-text hover:border-[var(--border-hover)] transition-colors min-w-[180px]"
      >
        <Search size={14} />
        <span>{t('common.search')}...</span>
        <span className="ml-auto text-xs theme-bg-muted px-1.5 py-0.5 rounded">⌘K</span>
      </button>
      <button onClick={() => setGlobalSearchOpen(true)} className="md:hidden p-2 rounded-xl theme-text-muted hover:theme-text hover:theme-bg-muted transition-colors">
        <Search size={18} />
      </button>

      {/* Notifications */}
      <div className="relative">
        <button
          onClick={() => { notifOpen ? setNotifOpen(false) : (closeAll(), setNotifOpen(true)); }}
          className="relative p-2 rounded-xl theme-text-muted hover:theme-text hover:theme-bg-muted transition-colors"
        >
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full" />
        </button>
        {notifOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
            <div className="absolute top-full right-0 mt-2 z-50 w-80 theme-bg-card border border-[var(--border)] rounded-2xl shadow-modal">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
                <h3 className="text-sm font-semibold theme-text">Bildirishnomalar</h3>
                <button onClick={() => setNotifOpen(false)} className="theme-text-muted hover:theme-text"><X size={14} /></button>
              </div>
              <div className="py-1">
                {[
                  { text: "Mahsulot 'Guruch' kam qoldi", time: '5 daqiqa', type: 'warn' },
                  { text: "Yangi kirim qo'shildi: #IN-0023", time: '1 soat', type: 'info' },
                  { text: "Abdullayev Tohir qarzi muddati o'tdi", time: '3 soat', type: 'danger' },
                ].map((n, i) => (
                  <div key={i} className="px-4 py-3 hover:theme-bg-muted transition-colors cursor-pointer flex gap-3">
                    <span className={clsx('mt-0.5 w-2 h-2 rounded-full shrink-0', n.type === 'warn' ? 'bg-warning' : n.type === 'danger' ? 'bg-danger' : 'bg-brand-400')} />
                    <div>
                      <p className="text-sm theme-text">{n.text}</p>
                      <p className="text-xs theme-text-muted mt-0.5">{n.time} oldin</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Theme toggle */}
      <button
        onClick={handleThemeToggle}
        className="p-2 rounded-xl theme-text-muted hover:theme-text hover:theme-bg-muted transition-colors"
        title={theme === 'dark' ? "Yorug' rejim" : "Qorong'u rejim"}
      >
        {theme === 'dark'
          ? <Sun size={18} className="text-amber-400" />
          : <Moon size={18} className="text-slate-500" />
        }
      </button>

      {/* Language */}
      <div className="relative">
        <button
          onClick={() => { langOpen ? setLangOpen(false) : (closeAll(), setLangOpen(true)); }}
          className="flex items-center gap-1.5 h-9 px-2.5 rounded-xl theme-text-muted hover:theme-text hover:theme-bg-muted transition-colors text-sm"
        >
          <Globe size={15} />
          <span className="hidden sm:inline">{currentLang.flag} {currentLang.label}</span>
          <ChevronDown size={13} className={clsx('transition-transform', langOpen && 'rotate-180')} />
        </button>
        {langOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setLangOpen(false)} />
            <div className="absolute top-full right-0 mt-2 z-50 theme-bg-card border border-[var(--border)] rounded-xl shadow-modal min-w-[160px] py-1">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.value}
                  onClick={() => handleLanguageChange(lang.value)}
                  className={clsx(
                    'w-full flex items-center gap-2 px-3 py-2.5 text-sm transition-colors',
                    language === lang.value ? 'text-brand-400 bg-brand-600/10' : 'theme-text-secondary hover:theme-text hover:theme-bg-muted',
                  )}
                >
                  <span>{lang.flag}</span>
                  <span>{lang.label}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* User menu */}
      <div className="relative">
        <button
          onClick={() => { userMenuOpen ? setUserMenuOpen(false) : (closeAll(), setUserMenuOpen(true)); }}
          className="flex items-center gap-2 h-9 pl-1 pr-2.5 rounded-xl theme-text-secondary hover:theme-text hover:theme-bg-muted transition-colors"
        >
          <div className="w-7 h-7 rounded-full bg-brand-600/30 border border-brand-500/30 flex items-center justify-center">
            <span className="text-brand-400 text-xs font-bold">{user?.fullName.charAt(0).toUpperCase() || 'U'}</span>
          </div>
          <span className="hidden sm:inline text-sm font-medium">{user?.fullName?.split(' ')[0]}</span>
          <ChevronDown size={13} className={clsx('transition-transform', userMenuOpen && 'rotate-180')} />
        </button>
        {userMenuOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
            <div className="absolute top-full right-0 mt-2 z-50 w-48 theme-bg-card border border-[var(--border)] rounded-xl shadow-modal py-1">
              <div className="px-3 py-3 border-b border-[var(--border)]">
                <p className="text-sm font-medium theme-text">{user?.fullName}</p>
                <p className="text-xs theme-text-muted capitalize">{user?.role}</p>
              </div>
              <button
                onClick={() => { navigate('/settings'); setUserMenuOpen(false); }}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm theme-text-secondary hover:theme-text hover:theme-bg-muted transition-colors"
              >
                <User size={15} />
                {t('settings.profile')}
              </button>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-danger hover:bg-danger/10 transition-colors"
              >
                <LogOut size={15} />
                {t('nav.logout')}
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
